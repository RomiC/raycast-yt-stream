## 1. Independent commands

- [x] 1.1 Add a shared channel-list hook and use it in both commands.
- [x] 1.2 Keep channel management separate and offer to open Manage Channels from the no-channels view.
- [x] 1.3 Load channels before the initial stream fetch. Refresh streams without reloading channels.

## 2. Filter and cache

- [x] 2.1 Build the channel filter from the loaded list, including channels with no streams.
- [x] 2.2 Key stream results by the loaded channel list instead of reconciling old results.
- [x] 2.3 Provide an empty state for a channel without streams.

## 3. Verification

- [ ] 3.1 Add automated coverage for channel loading, filter options, empty channels, and channel-read failures.
- [ ] 3.2 Add automated coverage for cache-key changes between sessions and stream refreshes within a session.
- [ ] 3.3 Verify the independent commands and refresh flow in Raycast on macOS and Windows. Neither platform has been tested in Raycast yet.
- [ ] 3.4 Run the relevant tests, TypeScript checks, lint, build, and strict OpenSpec validation.
