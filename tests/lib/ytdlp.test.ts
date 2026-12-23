import type { ChildProcess } from "node:child_process";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Channel } from "../../src/lib/types";

const processes = vi.hoisted(() => ({
  probeMode: "probe",
  batchMode: "hold",
  started: [] as { kind: string; args: string[]; child: ChildProcess; exited: Promise<void> }[],
  onStart: undefined as
    ((entry: { kind: string; args: string[]; child: ChildProcess; exited: Promise<void> }) => void) | undefined,
}));

vi.mock("@raycast/api", () => ({ environment: { supportPath: "unused" } }));
vi.mock("node:child_process", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:child_process")>();
  const { promisify } = await import("node:util");
  const fixture = join(process.cwd(), "tests", "fixtures", "fake-ytdlp.cjs");

  function record(kind: string, args: string[], child: ChildProcess) {
    const entry = { kind, args, child, exited: new Promise<void>((resolve) => child.once("exit", () => resolve())) };
    processes.started.push(entry);
    processes.onStart?.(entry);
    processes.onStart = undefined;
  }

  const execFile = vi.fn();
  Object.defineProperty(execFile, promisify.custom, {
    value: (_binary: string, args: string[], options: object) => {
      const probe = args[0] === "--version";
      const mode = probe ? processes.probeMode : processes.batchMode;
      const promise = promisify(actual.execFile)(process.execPath, [fixture, mode], options);
      record(probe ? "probe" : "batch", args, promise.child);
      return promise;
    },
  });

  return {
    ...actual,
    execFile,
  };
});

const first: Channel = { id: "1", channelId: "first", name: "First", thumbnail: null, description: null, createdAt: 0 };
const second: Channel = { ...first, id: "2", channelId: "second", name: "Second" };

function nextProcess() {
  return new Promise<(typeof processes.started)[number]>((resolve) => {
    processes.onStart = resolve;
  });
}

beforeEach(() => {
  vi.resetModules();
  processes.probeMode = "probe";
  processes.batchMode = "hold";
  processes.started = [];
  processes.onStart = undefined;
});

afterEach(() => {
  for (const { child } of processes.started) {
    if (child.exitCode === null && child.signalCode === null) child.kill();
  }
});

describe("yt-dlp subprocesses", () => {
  it("returns the entire batch only after the process exits", async () => {
    processes.batchMode = "batch";
    const { fetchStreamsBatch, isYtDlpReady } = await import("../../src/lib/ytdlp");
    await isYtDlpReady(new AbortController().signal);
    const started = nextProcess();
    let completed = false;
    const result = fetchStreamsBatch([first, second], new AbortController().signal);
    void result.then(
      () => {
        completed = true;
      },
      () => {},
    );
    const batch = await started;
    await new Promise<void>((resolve) => batch.child.stdout!.once("data", () => resolve()));

    expect(completed).toBe(false);
    expect((await result).map((stream) => stream.channelId)).toEqual(["first", "second"]);
    expect(batch.args.filter((arg) => arg.endsWith("/streams"))).toHaveLength(2);
  });

  it("rejects a failed batch", async () => {
    processes.batchMode = "fail";
    const { fetchStreamsBatch } = await import("../../src/lib/ytdlp");
    await expect(fetchStreamsBatch([first], new AbortController().signal)).rejects.toThrow();
    expect(processes.started.filter((entry) => entry.kind === "batch")).toHaveLength(1);
  });

  it("rejects malformed batch output", async () => {
    processes.batchMode = "invalid";
    const { fetchStreamsBatch } = await import("../../src/lib/ytdlp");
    await expect(fetchStreamsBatch([first], new AbortController().signal)).rejects.toThrow();
  });

  it("stops a running batch on cancellation", async () => {
    const { fetchStreamsBatch, isYtDlpReady } = await import("../../src/lib/ytdlp");
    await isYtDlpReady(new AbortController().signal);
    const controller = new AbortController();
    const started = nextProcess();
    const result = fetchStreamsBatch([first], controller.signal);
    const batch = await started;
    controller.abort();
    await expect(result).rejects.toMatchObject({ name: "AbortError" });
    await batch.exited;
    expect(batch.child.exitCode !== null || batch.child.signalCode !== null).toBe(true);
  });

  it("does not start a process for an already cancelled fetch", async () => {
    const { fetchStreamsBatch } = await import("../../src/lib/ytdlp");
    const controller = new AbortController();
    controller.abort();
    await expect(fetchStreamsBatch([first], controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(processes.started).toHaveLength(0);
  });

  it("does not cache a failed probe when it was cancelled", async () => {
    processes.probeMode = "hold";
    const { isYtDlpReady } = await import("../../src/lib/ytdlp");
    const controller = new AbortController();
    const started = nextProcess();
    const result = isYtDlpReady(controller.signal);
    const child = await started;
    controller.abort();
    await expect(result).rejects.toMatchObject({ name: "AbortError" });
    await child.exited;

    processes.probeMode = "probe";
    await expect(isYtDlpReady(new AbortController().signal)).resolves.toBe(true);
    expect(processes.started.filter((entry) => entry.kind === "probe")).toHaveLength(2);
  });
});
