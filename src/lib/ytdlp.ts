import { environment } from "@raycast/api";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { createWriteStream, existsSync } from "node:fs";
import { chmod, mkdir, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { Readable, Transform } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import { pipeline } from "node:stream/promises";
import { promisify } from "node:util";
import { channelPageUrl } from "./channel-resolver";
import { isAbortError, UserError } from "./errors";
import { StreamState, type Channel, type Stream } from "./types";

const run = promisify(execFile);

const RELEASE_BASE = "https://github.com/yt-dlp/yt-dlp/releases/latest/download";
const ASSET = process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp_macos";
const PLAYLIST_LIMIT = 20;
const INSTALL_TIMEOUT_MS = 60_000;
const EXEC_TIMEOUT_MS = 60_000;
const MAX_BUFFER = 64 * 1024 * 1024;

export type DownloadProgress = { received: number; total: number };

function localBinaryPath(): string {
  return join(environment.supportPath, "bin", ASSET);
}

let systemBinary: boolean | undefined;

async function hasSystemYtDlp(signal: AbortSignal): Promise<boolean> {
  if (systemBinary === undefined) {
    try {
      await run("yt-dlp", ["--version"], { timeout: 10_000, signal });
      systemBinary = true;
    } catch (error) {
      if (isAbortError(error)) throw error;
      systemBinary = false;
    }
  }
  return systemBinary;
}

/** True when a usable yt-dlp already exists, so the setup screen can be skipped. */
export async function isYtDlpReady(signal: AbortSignal): Promise<boolean> {
  signal.throwIfAborted();
  return (await hasSystemYtDlp(signal)) || existsSync(localBinaryPath());
}

/** Never downloads on its own: the user must approve the download from the setup screen. */
async function resolveYtDlp(signal: AbortSignal): Promise<string> {
  if (await hasSystemYtDlp(signal)) {
    return "yt-dlp";
  }

  const local = localBinaryPath();
  if (existsSync(local)) {
    return local;
  }

  throw new UserError("validation", "yt-dlp is not installed yet. Open Browse Streams to download it.");
}

let installing: Promise<string> | undefined;

/** User-triggered install; reports bytes so the UI can show progress. */
export function installYtDlp(onProgress?: (progress: DownloadProgress) => void): Promise<string> {
  installing ??= downloadYtDlp(onProgress).catch((error) => {
    installing = undefined;
    throw error;
  });
  return installing;
}

async function downloadYtDlp(onProgress?: (progress: DownloadProgress) => void): Promise<string> {
  const binaryPath = localBinaryPath();
  if (existsSync(binaryPath)) {
    return binaryPath;
  }

  const partialPath = `${binaryPath}.download`;
  try {
    await mkdir(join(environment.supportPath, "bin"), { recursive: true });
    const expected = await expectedChecksum(ASSET);
    const actual = await download(`${RELEASE_BASE}/${ASSET}`, partialPath, onProgress);
    if (actual !== expected) {
      throw new Error(`Checksum mismatch: expected ${expected}, got ${actual}`);
    }
    await chmod(partialPath, 0o755);
    await rename(partialPath, binaryPath);
    return binaryPath;
  } catch (error) {
    await rm(partialPath, { force: true });
    throw new UserError("network", "Could not download yt-dlp. Install it manually or check your connection.", {
      cause: error,
    });
  }
}

async function expectedChecksum(asset: string): Promise<string> {
  const response = await fetch(`${RELEASE_BASE}/SHA2-256SUMS`, { signal: AbortSignal.timeout(INSTALL_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`Checksum list returned HTTP ${response.status}`);
  }

  const line = (await response.text())
    .split("\n")
    .map((entry) => entry.trim())
    .find((entry) => entry.endsWith(` ${asset}`) || entry.endsWith(`*${asset}`));
  if (!line) {
    throw new Error(`No checksum published for ${asset}`);
  }
  return line.split(/\s+/)[0];
}

/** Streams the download to disk while hashing it, so the file is verified before it is used. */
async function download(
  url: string,
  destination: string,
  onProgress?: (progress: DownloadProgress) => void,
): Promise<string> {
  const response = await fetch(url, { signal: AbortSignal.timeout(INSTALL_TIMEOUT_MS) });
  if (!response.ok || !response.body) {
    throw new Error(`Download returned HTTP ${response.status}`);
  }

  const total = Number(response.headers.get("content-length")) || 0;
  const hash = createHash("sha256");
  let received = 0;
  const hasher = new Transform({
    transform(chunk: Buffer, _encoding, callback) {
      hash.update(chunk);
      received += chunk.length;
      onProgress?.({ received, total });
      callback(null, chunk);
    },
  });

  await pipeline(Readable.fromWeb(response.body as NodeReadableStream), hasher, createWriteStream(destination));
  return hash.digest("hex");
}

export async function fetchStreamsBatch(channels: Channel[], signal: AbortSignal): Promise<Stream[]> {
  signal.throwIfAborted();
  if (channels.length === 0) return [];
  const binary = await resolveYtDlp(signal);
  const args = [
    "--flat-playlist",
    "--dump-json",
    "--ignore-errors",
    "--playlist-end",
    String(PLAYLIST_LIMIT),
    ...channels.map((channel) => `${channelPageUrl(channel.channelId)}/streams`),
  ];
  const { stdout } = await run(binary, args, { signal, timeout: EXEC_TIMEOUT_MS, maxBuffer: MAX_BUFFER });

  const channelsById = new Map(channels.map((channel) => [channel.channelId, channel]));
  const streams: Stream[] = [];
  for (const line of stdout.split("\n")) {
    if (!line.trim()) continue;
    const entry = JSON.parse(line) as { playlist_id?: unknown };
    const channel = typeof entry.playlist_id === "string" ? channelsById.get(entry.playlist_id) : undefined;
    const stream = channel && parseStreams(line, channel)[0];
    if (!stream) throw new Error("Batch stream fetch returned invalid output.");
    streams.push(stream);
  }
  return streams;
}

export function parseStreams(output: string, channel: Channel): Stream[] {
  const streams: Stream[] = [];

  for (const line of output.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }

    let entry: { id?: unknown; title?: unknown; live_status?: unknown };
    try {
      entry = JSON.parse(trimmed) as typeof entry;
    } catch {
      continue;
    }

    if (typeof entry.id !== "string" || typeof entry.title !== "string") {
      continue;
    }

    streams.push({
      videoId: entry.id,
      title: entry.title,
      channelId: channel.channelId,
      channelName: channel.name,
      thumbnail: `https://i.ytimg.com/vi/${entry.id}/mqdefault.jpg`,
      state: entry.live_status === "is_live" ? StreamState.Live : StreamState.Recording,
    });
  }

  // yt-dlp already lists live streams first; this keeps that order explicit and stable.
  return streams.sort((a, b) => Number(b.state === StreamState.Live) - Number(a.state === StreamState.Live));
}
