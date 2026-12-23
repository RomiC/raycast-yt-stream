import { isAbortError, UserError } from "./errors";
import { StreamState, type Channel, type Stream } from "./types";
import { fetchStreamsBatch } from "./ytdlp";

const STATE_ORDER: Record<StreamState, number> = { [StreamState.Live]: 0, [StreamState.Recording]: 1 };

type BrowseData = {
  streams: Stream[];
};

export async function loadStreams(channels: Channel[], signal: AbortSignal): Promise<BrowseData> {
  signal.throwIfAborted();
  try {
    const streams = await fetchStreamsBatch(channels, signal);
    streams.sort((a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state]);
    return { streams };
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new UserError("network", "Could not fetch streams. Try again.", { cause: error });
  }
}
