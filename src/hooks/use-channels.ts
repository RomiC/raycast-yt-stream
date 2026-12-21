import { usePromise } from "@raycast/utils";
import { listChannels } from "../lib/channels";

export function useChannels() {
  return usePromise(listChannels);
}
