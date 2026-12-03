# Tasks

## 1. Foundations

- [x] 1.1 Register the two view commands and both preferences, with no defaults
- [x] 1.2 Define the domain types: `Channel`, `Stream`, `StreamState`, `ServiceConfig`
- [x] 1.3 Add a user-safe error type and a mapper that redacts secrets

## 2. Channel storage and lookup

- [x] 2.1 Store channels in local storage with validation on read
- [x] 2.2 Insert, rename and remove, de-duplicated by channel ID
- [x] 2.3 Resolve a URL, handle, channel ID or plain name into a canonical channel
- [x] 2.4 Extract title, avatar, channel ID and description from the channel page

## 3. Stream metadata

- [x] 3.1 Fetch a channel's streams through `yt-dlp` and parse the JSONL output
- [x] 3.2 Map `live_status` to the two displayed states and build 16:9 thumbnails
- [x] 3.3 Retry a failed run once before reporting the channel as failed

## 4. Stream tooling

- [x] 4.1 Detect an existing binary on `PATH` or a previously installed copy
- [x] 4.2 Download the release, verify its checksum, mark it executable and cache it
- [x] 4.3 Setup screen explaining the download with progress and consent

## 5. Stream list

- [x] 5.1 Grid of streams with cover art, title, channel and state
- [x] 5.2 Filters for all streams, per channel and per state, with complementary grouping
- [x] 5.3 Frecency ordering with live-before-recorded fallback
- [x] 5.4 Cache the previous result and refresh in the background
- [x] 5.5 Empty states that lead to adding, refreshing or managing channels

## 6. Playback

- [x] 6.1 Start a stream on the service and confirm with a single toast
- [x] 6.2 Validate the video ID and keep the token out of every message
- [x] 6.3 Open in browser and copy link, recording visits for ordering

## 7. Channel management

- [x] 7.1 Add and rename form with debounced lookup and cancellation
- [x] 7.2 Remove with confirmation
- [x] 7.3 Export the list to a dated JSON file and reveal it
- [x] 7.4 Import a file with atomic validation and duplicate skipping

## 8. Wrap-up

- [x] 8.1 Token audit across logs, toasts, URLs and error messages
- [x] 8.2 Consistent wording for empty and error states
- [x] 8.3 Lint, build and formatting clean across both commands
