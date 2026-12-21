## Context

Browse Streams and Manage Channels are independent commands. Both use the same validated channel list in Raycast LocalStorage. Browse Streams must load that list before it fetches streams. See the proposal and delta spec for the behavior contract.

## Decisions

### Share a channel-list hook

Both commands use the same `useChannels` hook to load the list. Each command owns its own hook instance. Browse Streams reads the list when it opens. A failed channel read prevents a stream fetch and directs the user to reopen Browse Streams.

### Keep the commands independent

Browse Streams does not embed channel management. Its no-channels view can launch the separate Manage Channels command. The user reopens Browse Streams after adding channels. No navigation callback, storage subscription, or cross-command reconciliation is needed.

### Fetch and cache by channel list

Pass the successfully loaded channel list to the stream fetch. Do not start a fetch until the channel read succeeds. Use that list as the cached promise argument, so cached streams belong to the same channel list that produced them. A different list uses a different cache entry instead of filtering or reconciling an older result. A rename also changes the cache key, so cached stream labels remain consistent.

Refresh fetches streams for the same channel list without remounting the grid. The filter uses the loaded channels, including channels with no streams. Channel-list changes appear the next time Browse Streams opens.

## Risks / Trade-offs

- **Changed channel list** → A different list has no matching cache on its first load. The view waits for fresh streams instead of showing an older list.
- **Cache growth** → Different channel lists produce separate entries in Raycast's cache. Review cache behavior as part of the separate performance change.
- **Channel changes during a session** → Browse Streams keeps its initial channel list until the user reopens the command.

## Migration Plan

The channel storage format does not change. The new stream cache key does not reuse the previous unkeyed cache. Rollback restores the old command behavior and does not change stored channels.
