import { beforeEach, describe, expect, it, vi } from "vitest";
import { Grid } from "@raycast/api";
import BrowseStreams from "../src/index";
import { YtDlpInstall } from "../src/components/ytdlp-install";
import type { Channel } from "../src/lib/types";

const mocks = vi.hoisted(() => ({
  useChannels: vi.fn(),
  useYtdlpStatus: vi.fn(),
}));

vi.mock("@raycast/api", () => ({
  Action: vi.fn(),
  ActionPanel: vi.fn(),
  Grid: Object.assign(vi.fn(), { EmptyView: vi.fn() }),
  Icon: { Livestream: "live", Clock: "clock", Warning: "warning", ArrowClockwise: "retry" },
}));
vi.mock("@raycast/utils", () => ({ useCachedPromise: vi.fn(), useFrecencySorting: vi.fn() }));
vi.mock("../src/hooks/use-channels", () => ({ useChannels: mocks.useChannels }));
vi.mock("../src/hooks/use-ytdlp-status", () => ({ useYtdlpStatus: mocks.useYtdlpStatus }));
vi.mock("../src/components/ytdlp-install", () => ({ YtDlpInstall: () => null }));
vi.mock("../src/lib/ytdlp", () => ({ fetchStreamsBatch: vi.fn() }));

const channels: Channel[] = [
  { id: "1", channelId: "first", name: "First", thumbnail: null, description: null, createdAt: 0 },
];
const revalidate = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
  mocks.useChannels.mockReturnValue({ data: channels, isLoading: false });
  mocks.useYtdlpStatus.mockReturnValue({ data: true, isLoading: false, revalidate });
});

describe("BrowseStreams yt-dlp gate", () => {
  it("shows setup when yt-dlp is missing and rechecks after installation", () => {
    mocks.useYtdlpStatus.mockReturnValue({ data: false, isLoading: false, revalidate });

    const view = BrowseStreams();

    expect(view.type).toBe(YtDlpInstall);
    expect(view.props.onInstalled).toBe(revalidate);
  });

  it("opens the grid when yt-dlp is available", () => {
    const view = BrowseStreams();

    expect(view.type.name).toBe("BrowseGrid");
    expect(view.props.channels).toEqual(channels);
    expect(mocks.useYtdlpStatus).toHaveBeenCalledWith(true);
  });

  it("shows loading while channels are loading", () => {
    mocks.useChannels.mockReturnValue({ isLoading: true });
    mocks.useYtdlpStatus.mockReturnValue({ isLoading: false, revalidate });

    const view = BrowseStreams();

    expect(view.type).toBe(Grid);
    expect(view.props.isLoading).toBe(true);
    expect(mocks.useYtdlpStatus).toHaveBeenCalledWith(false);
  });

  it("shows loading while checking yt-dlp", () => {
    mocks.useYtdlpStatus.mockReturnValue({ isLoading: true, revalidate });

    const view = BrowseStreams();

    expect(view.type).toBe(Grid);
    expect(view.props.isLoading).toBe(true);
  });

  it("offers a retry if the check fails", () => {
    const error = new Error("probe failed");
    mocks.useYtdlpStatus.mockReturnValue({ error, isLoading: false, revalidate });

    const view = BrowseStreams();

    expect(view.type.name).toBe("LoadErrorEmptyView");
    expect(view.props.error).toBe(error);
    expect(view.props.onRetry).toBe(revalidate);
    const emptyView = view.type(view.props).props.children;
    expect(emptyView.props.actions.props.children.props.onAction).toBe(revalidate);
  });

  it("does not check yt-dlp when loading channels fails", () => {
    mocks.useChannels.mockReturnValue({ error: new Error("channel load failed"), isLoading: false });

    const view = BrowseStreams();

    expect(view.type.name).toBe("LoadErrorEmptyView");
    const emptyView = view.type(view.props).props.children;
    expect(emptyView.props.actions).toBeUndefined();
    expect(emptyView.props.description).toContain("Reopen Browse Streams");
    expect(mocks.useYtdlpStatus).toHaveBeenCalledWith(false);
  });

  it("shows loading rather than a previous error while retrying the check", () => {
    mocks.useYtdlpStatus.mockReturnValue({ error: new Error("probe failed"), isLoading: true, revalidate });

    const view = BrowseStreams();

    expect(view.type).toBe(Grid);
    expect(view.props.isLoading).toBe(true);
  });

  it("shows the no-channels view without checking yt-dlp", () => {
    mocks.useChannels.mockReturnValue({ data: [], isLoading: false });

    const view = BrowseStreams();

    expect(view.type.name).toBe("NoChannelsEmptyView");
    expect(mocks.useYtdlpStatus).toHaveBeenCalledWith(false);
  });
});
