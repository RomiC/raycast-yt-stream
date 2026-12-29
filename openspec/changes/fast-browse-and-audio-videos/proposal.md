## Why

A refresh can take minutes, and the browse view waits for every channel before it shows fresh results. The view also excludes ordinary videos even when they offer a separate audio-only format.

## What Changes

- Investigate the delay and target a first fresh result within 15 seconds for normal use with five saved channels, under documented benchmark conditions.
- Keep cached results visible during refreshes and replace the list once the batch finishes. Show an error and offer a retry if it fails.
- Cancel obsolete fetches when a refresh is superseded or the view closes, without reporting cancellation as a failure.
- Include ordinary videos with a verified separate audio-only format. Hide videos when that format cannot be verified.
- Investigate bounded initial results and access to older entries without delaying the first results.
- Evaluate Streamlink against yt-dlp for discovery, format verification, performance, and cross-platform support. Verify playback compatibility with the `yt-stream` service before choosing an approach.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stream-listing`: Add eligible ordinary videos and requirements for refresh performance and batch failures.
- `stream-tool`: Reassess the media tool and its setup if the investigation supports a change in dependency.

## Impact

- Affects media discovery, caching, the Browse Streams view, and potentially tool installation and dependencies on macOS and Windows.
- Requires investigation of `yt-stream` playback compatibility. No service change is assumed.
- Channel-filter consistency is a separate change, `channel-filter-consistency`.
