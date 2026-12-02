# Initial Implementation

## Why

The extension started as a shell script: pick a channel with `fzf`, pick a stream, call the `yt-stream` API. Raycast can host the same flow natively, with cover art, filtering and no dependency on a terminal, so the workflow was rebuilt as an extension.

## What changed

- Two Raycast commands: **Browse Streams** (grid of streams, filters, start stream) and **Manage Channels** (add, rename, remove, import, export).
- Channels are stored in Raycast local storage instead of a hand-edited list.
- Stream metadata comes from `yt-dlp` rather than an RSS feed, because only `yt-dlp` reports an exact live status.
- The API token moved from a secret manager lookup into a Raycast password preference.

## Capabilities introduced

The following capability specs were created from this change:

- `configuration`
- `channel-store`
- `channel-lookup`
- `channel-import-export`
- `stream-listing`
- `stream-playback`
- `stream-tool`

## Notes

The implementation was completed before the spec baseline was written, so the specs above describe the delivered behaviour rather than a plan. The work breakdown survives in `tasks.md`, and the reasoning — data model, module layout, error handling, risks and open questions — in `design.md`.
