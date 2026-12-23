import { usePromise } from "@raycast/utils";
import { useRef } from "react";
import { isYtDlpReady } from "../lib/ytdlp";

export function useYtdlpStatus(enabled: boolean) {
  const abortable = useRef<AbortController | null>(null);

  return usePromise(() => isYtDlpReady(abortable.current!.signal), [], {
    abortable,
    execute: enabled,
    onError: () => undefined,
  });
}
