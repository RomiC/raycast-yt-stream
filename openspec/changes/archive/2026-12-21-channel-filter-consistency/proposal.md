## Why

The browse view derives channel filter options from cached streams. The filter can therefore show outdated channels until the media refresh finishes, and it omits saved channels without streams.

## What Changes

- Keep Browse Streams and Manage Channels independent. Offer to open Manage Channels from the no-channels view.
- Load saved channels through a shared hook when Browse Streams opens. Refresh streams without reloading channels.
- Build channel filter options from every saved channel, including channels with no streams. Always offer the `Live` and `Recordings` state options.
- Use cached streams only for the channel list that produced them, without reconciling an older cache against a new list.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stream-listing`: Load the current channel list before streams, use it for filter options and cache selection, and keep channel management in its separate command.

## Impact

- Affects both commands, their shared channel-list hook, the Browse Streams filter, and stream cache keys.
- Does not change the channel store format or the media source.
- The related `fast-browse-and-audio-videos` change covers fetch performance and ordinary videos.
