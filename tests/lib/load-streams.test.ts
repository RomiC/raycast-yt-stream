import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadStreams } from "../../src/lib/load-streams";
import { StreamState, type Channel, type Stream } from "../../src/lib/types";
import { fetchStreamsBatch } from "../../src/lib/ytdlp";

vi.mock("../../src/lib/ytdlp", () => ({ fetchStreamsBatch: vi.fn() }));

const channels: Channel[] = [
  { id: "1", channelId: "first", name: "First", thumbnail: null, description: null, createdAt: 0 },
  { id: "2", channelId: "second", name: "Second", thumbnail: null, description: null, createdAt: 0 },
];

function stream(channelId: string, videoId: string): Stream {
  return { channelId, videoId, channelName: channelId, title: videoId, thumbnail: "", state: StreamState.Recording };
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("loadStreams", () => {
  it("returns the completed batch", async () => {
    const first = stream("first", "new");
    const signal = new AbortController().signal;
    vi.mocked(fetchStreamsBatch).mockResolvedValue([first]);

    const result = await loadStreams(channels, signal);

    expect(result.streams).toEqual([first]);
    expect(fetchStreamsBatch).toHaveBeenCalledExactlyOnceWith(channels, signal);
  });

  it("reports a batch failure without retrying", async () => {
    const failure = new Error("batch failed");
    vi.mocked(fetchStreamsBatch).mockRejectedValue(failure);

    await expect(loadStreams(channels, new AbortController().signal)).rejects.toMatchObject({
      name: "UserError",
      message: "Could not fetch streams. Try again.",
      cause: failure,
    });
    expect(fetchStreamsBatch).toHaveBeenCalledTimes(1);
  });

  it("propagates cancellation without reporting a fetch failure", async () => {
    const controller = new AbortController();
    vi.mocked(fetchStreamsBatch).mockImplementation(async () => {
      controller.abort();
      throw controller.signal.reason;
    });

    await expect(loadStreams(channels, controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(fetchStreamsBatch).toHaveBeenCalledTimes(1);
  });
});
