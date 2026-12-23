import { beforeEach, describe, expect, it, vi } from "vitest";
import { useYtdlpStatus } from "../../src/hooks/use-ytdlp-status";

const mocks = vi.hoisted(() => ({
  controller: new AbortController(),
  usePromise: vi.fn(),
  isYtDlpReady: vi.fn(),
}));

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  useRef: () => ({ current: mocks.controller }),
}));
vi.mock("@raycast/utils", () => ({ usePromise: mocks.usePromise }));
vi.mock("../../src/lib/ytdlp", () => ({ isYtDlpReady: mocks.isYtDlpReady }));

beforeEach(() => {
  vi.resetAllMocks();
});

describe("useYtdlpStatus", () => {
  it("returns the promise status and enables the check", () => {
    const status = { data: true, isLoading: false, revalidate: vi.fn() };
    mocks.usePromise.mockReturnValue(status);

    expect(useYtdlpStatus(true)).toBe(status);
    expect(mocks.usePromise).toHaveBeenCalledWith(
      expect.any(Function),
      [],
      expect.objectContaining({
        abortable: { current: mocks.controller },
        execute: true,
        onError: expect.any(Function),
      }),
    );
  });

  it("passes the abort signal to the readiness check", async () => {
    mocks.isYtDlpReady.mockResolvedValue(true);
    useYtdlpStatus(true);
    const check = mocks.usePromise.mock.calls[0][0] as () => Promise<boolean>;

    await expect(check()).resolves.toBe(true);
    expect(mocks.isYtDlpReady).toHaveBeenCalledWith(mocks.controller.signal);
  });

  it("disables the check when requested", () => {
    useYtdlpStatus(false);

    expect(mocks.usePromise).toHaveBeenCalledWith(
      expect.any(Function),
      [],
      expect.objectContaining({ execute: false }),
    );
  });
});
