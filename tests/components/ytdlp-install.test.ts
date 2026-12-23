import { beforeEach, describe, expect, it, vi } from "vitest";
import { YtDlpInstall } from "../../src/components/ytdlp-install";

const mocks = vi.hoisted(() => ({ install: vi.fn(), showToast: vi.fn() }));

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  useState: () => [undefined, vi.fn()],
}));
vi.mock("@raycast/api", () => ({
  Action: vi.fn(),
  ActionPanel: vi.fn(),
  Detail: vi.fn(),
  Icon: { Download: "download" },
  Toast: { Style: { Success: "success", Failure: "failure" } },
  showToast: mocks.showToast,
}));
vi.mock("../../src/lib/ytdlp", () => ({ installYtDlp: mocks.install }));

beforeEach(() => {
  vi.resetAllMocks();
  mocks.showToast.mockResolvedValue(undefined);
});

describe("YtDlpInstall", () => {
  it("rechecks the tool after installation", async () => {
    mocks.install.mockResolvedValue("/installed/yt-dlp");
    const onInstalled = vi.fn();
    const view = YtDlpInstall({ onInstalled });
    const action = view.props.actions.props.children;

    await action.props.onAction();

    expect(onInstalled).toHaveBeenCalledOnce();
  });

  it("does not leave setup when installation fails", async () => {
    mocks.install.mockRejectedValue(new Error("download failed"));
    const onInstalled = vi.fn();
    const view = YtDlpInstall({ onInstalled });
    const action = view.props.actions.props.children;

    await action.props.onAction();

    expect(onInstalled).not.toHaveBeenCalled();
    expect(mocks.showToast).toHaveBeenCalledWith(expect.objectContaining({ style: "failure" }));
  });
});
