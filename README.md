# YouTube Stream for Raycast

Pick a live stream from your favourite YouTube channels and play it on your speakers through a local `yt-stream` service — without opening a browser.

## What you get

- **Browse Streams** — one grid with everything your channels are streaming right now and what they streamed before. Cover art, `LIVE` / `RECORDING` badges, filters by channel and state, and the streams you use most float to the top.
- **Manage Channels** — add a channel by URL, `@handle` or name, rename it, remove it, and move your whole list between machines as JSON.

Press **Enter** on a stream and it starts playing. **⌘⇧C** copies its link, **⌘P** opens the filter.

## Requirements

- **Raycast** on macOS or Windows.
- **`yt-dlp`** — optional, the extension offers to download it for you.
- **A `yt-stream` service** you can reach over HTTP, with its API token.

## Setup

1. Run **Manage Channels** and add at least one channel. Start typing a name — the channel is looked up automatically, and the title plus its description appear once it is found. If the result is not the channel you expected, paste the full channel URL instead.
2. Set the two preferences in the extension settings:

- **Stream API URL** — base URL of your service, protocol, host and port only, for example `https://yt-stream.example.com:8443`. The `/api/stream` path is added for you.
- **API Token** — the bearer token for that service, stored by Raycast as a password preference.

3. Open **Browse Streams**. If `yt-dlp` is not available yet, the command shows a setup screen with the download size, its source and a progress indicator. The download comes from the official GitHub releases and is verified against the release checksums before use — the arrangement Raycast's guidelines ask for. If you already have `yt-dlp` on your `PATH`, that copy is used and nothing is downloaded, and nothing is ever downloaded without your consent.

## How it works

- Channels are stored in Raycast's `LocalStorage` as a validated JSON array. The YouTube channel ID is the key; the channel URL is derived, never stored.
- Streams are read with `yt-dlp --flat-playlist --dump-json` against the channel's `/streams` tab, which is the only source that reports an exact live status.
- Starting a stream is a single request to `{Stream API URL}/api/stream?url=https://youtu.be/<id>` with the bearer token. The service answers with HTTP 302 when it accepted the stream; any other status is shown as an error with its code.
- The token is sent only in the `Authorization` header. It never appears in a URL, a log, a toast or an error message.

## Known limitations

- **`RECORDING` means "already published"** — YouTube's stream list does not separate a finished live stream from an ordinary upload, and ordinary uploads are not listed here at all.
- **No inline previews** — Raycast forms cannot render images, so a channel avatar is shown on the submit action and in the channel list rather than inside the form.

## Development

```bash
npm install
npm run dev     # open the extension in Raycast with hot reload
npm run lint    # ESLint, Prettier and manifest checks
npm test        # run automated tests
npm run test:types  # type-check application and test code
npm run build   # type-check and bundle every command
```

Behaviour is specified in [`openspec/specs`](openspec/specs) — plain Markdown, one file per capability, validated with `npx @fission-ai/openspec validate --all`. The reasoning behind it lives in [`openspec/changes/archive/2026-11-27-initial-implementation/design.md`](openspec/changes/archive/2026-11-27-initial-implementation/design.md).
