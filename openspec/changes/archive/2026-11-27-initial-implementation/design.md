# Design: Initial Implementation

## Context

A Raycast extension is a Node process packaged by `ray build`. It may spawn processes and access the file system, which makes two things possible: reading YouTube metadata through a real tool, and keeping the channel list in plain form. Both were chosen over remote dependencies.

## Goals and non-goals

Goals: a single-screen Raycast UI instead of a terminal flow; a configurable service endpoint and token; exact live status without a YouTube API key; channels persisted locally; the token kept out of arguments, logs and error messages.

Non-goals: YouTube search beyond resolving a pasted reference; scheduling, favourites or per-device control; a YouTube API key or OAuth; Store submission polish.

## Decisions

### yt-dlp for stream metadata

Options considered: YouTube RSS feed, scraping the channel `/streams` page, YouTube Data API, `yt-dlp`.

The RSS feed has no live-status field, and in testing it omitted four of five concurrent live streams. Scraping the page works but means parsing more than a megabyte of churning HTML per channel and depends on localised text. The Data API needs a key and quota. `yt-dlp` reports `live_status` explicitly, and the `/streams` playlist it reads lists streams only, so ordinary uploads never appear.

Cost: an external binary, resolved in this order — a copy on `PATH`, a copy the extension installed earlier, otherwise a setup screen offers the download.

### Downloading the binary

The download follows Raycast's published guideline for binaries: it comes from a server the author does not control (the project's own GitHub releases) and is verified against the release checksums before use. Nothing is downloaded without the user confirming it on the setup screen.

### Local storage over a database

Raycast's SQL helpers open a database read-only and expect it to exist, so a real database would mean depending on the runtime shipping `node:sqlite`. The channel list is a handful of records, so a validated JSON array in local storage is enough. Trade-off: whole-list read-modify-write, and no constraints, so uniqueness and validation are enforced in code.

### Channel identity

The YouTube channel ID is the identity; the page URL is derived from it and never stored. Imports assign a fresh local identifier to every accepted record, because removal and rename match on that identifier.

### Ordering

Streams are ordered by frecency keyed on the video ID, with live-before-recorded as the fallback for streams never opened. Channels are deliberately not re-ordered.

### One filter control

Raycast exposes a single search-bar accessory, so the dropdown carries both dimensions as `state|channel`. It offers only combinations that exist, and the grid groups by whichever dimension is not filtered.

## Data model

### Preferences

| Key            | Type        | Required | Default | Notes                                                                                            |
| -------------- | ----------- | -------- | ------- | ------------------------------------------------------------------------------------------------ |
| `streamApiUrl` | `textfield` | yes      | —       | Service base URL, protocol + host + port only, for example `https://yt-stream.example.com:8443`. |
| `apiToken`     | `password`  | yes      | —       | Bearer token, stored by Raycast as a password preference.                                        |

### Channel record

Stored as a JSON array under the single local storage key `channels`:

```json
{
  "id": "uuid",
  "name": "Lofi Girl",
  "channelId": "UCSJ4gkVC6NrvII8umztf0Ow",
  "thumbnail": "https://…",
  "description": "Channel About text…",
  "createdAt": 1731000000000
}
```

`channelId` is the natural key; the page URL is derived with `channelPageUrl`. Records written before `description` existed are normalised to `null` rather than rejected.

## Module layout

```
src/
  index.tsx                    # Browse Streams command (grid, filters, start stream)
  manage-channels.tsx          # Manage Channels command (list, add, rename, remove, import, export)
  components/
    add-edit-channel-form.tsx  # shared add/rename form, pushed from other views
    import-channels-form.tsx   # file picker + merge, pushed from Manage Channels
    ytdlp-install.tsx          # yt-dlp setup screen with download progress
  lib/
    types.ts                   # Channel, Stream, StreamState, ServiceConfig
    channels.ts                # LocalStorage-backed store with validation and bulk import
    channel-io.ts              # serialize, parse, merge and write channel exports
    channel-resolver.ts        # URL, @handle or name → canonical channel details
    ytdlp.ts                   # binary detection, install with progress, fetchStreams()
    api.ts                     # startStream(videoId, serviceConfig)
    text.ts                    # XML/HTML entity decoding for the channel scraper
    errors.ts                  # user-facing error mapping with secret redaction
```

## Data flow

```
Channel form (add) ──resolve──▶ LocalStorage ◀──merge── Import Channels (JSON file)
                                    │
Browse Streams ──reads──────────────┤
                                    └──reads──▶ Export Channels (JSON file)
        │
        ▼
  load channels ──▶ for each: fetchStreams() (yt-dlp)
                            │
                            ▼
              Stream[] (videoId, title, channel, thumbnail, state)
                            │
                            ▼
          [Grid] ──filter by channel/state──▶ [Grid.Item]
                            │
                         Enter
                            ▼
                       startStream()
                            │
                            ▼
            GET {streamApiUrl}/api/stream?url=…  (Bearer token)
                            │
               302 → success | else → error message
```

## Error handling

| Condition                      | Behaviour                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------ |
| Missing or invalid preferences | Reported when starting a stream, not at launch, with the field named.          |
| No channels added              | Empty state offering to add a channel or manage the list.                      |
| Channel lookup fails           | Typed message: not found, not a channel link, unreachable, or unreadable page. |
| One channel's streams fail     | Retried once, then reported in a summary message while the rest render.        |
| Streams empty                  | Empty state offering refresh, add channel or manage list.                      |
| Invalid video ID               | Rejected before any network call.                                              |
| Service non-302                | Failure message carrying the status code, never the token.                     |
| Import malformed or invalid    | Whole import rejected, offending entry named, stored list untouched.           |
| Export with empty list         | Message instead of a file.                                                     |

## Security

- The token lives in a password preference and is read only to build the `Authorization` header.
- It is never written to a URL, a log, a toast or an error message; the one path that holds it also passes it to the redactor.
- No secret manager, helper CLI or OAuth flow is required.

## Interfaces

The service contract is a single request: `GET {base}/api/stream?url=https://youtu.be/<id>` with a bearer token, expecting HTTP 302. The client sets `redirect: "manual"` because `fetch` follows redirects by default and would hide the status.

## Risks

- YouTube markup changes can break the channel resolver, which scrapes the channel page.
- `yt-dlp` output is stable but still a third-party contract; the parser tolerates unknown fields.
- The `RECORDING` label is honest about what the source provides, not about the video's history.

## Open questions

- **Storage growth**: local storage holds the list as one JSON value; revisit if streams or play history are ever persisted.
- **Store strategy**: local storage is store-friendly and the binary download matches the published guideline; publishing would still mean shipping `package-lock.json` and passing review of the scraping behaviour.
- **Import conflict policy**: imports merge and skip duplicates; confirm whether a "replace all" option is ever needed, and whether importing should refresh `thumbnail` for existing channels.
- **Avatar preview**: forms cannot render images, so the avatar only appears on the action and in the channel list; confirm that is enough.
