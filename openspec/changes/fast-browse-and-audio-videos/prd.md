# PRD: Faster browsing and audio-capable videos

**Status:** Draft. The performance investigation and the open decisions below are not complete. Channel-filter consistency is covered by the [related PRD](../archive/2026-12-21-channel-filter-consistency/prd.md).

## Problem

The browse view can take minutes to refresh. Users cannot see fresh results until every channel request finishes. The view also excludes ordinary videos, even when they offer a separate audio-only format.

## Goals

- Show the first fresh results within 15 seconds under the benchmark conditions that this project will define.
- Include ordinary videos that offer a separate audio-only format, subject to service compatibility.
- Show useful cached results while a refresh runs, then replace the list once the refresh finishes.

## Baseline behavior and investigation

Before this change, the browse view started a `yt-dlp` process for each saved channel. Each process requested up to 20 entries from the channel's `/streams` tab. The view waited for all processes to finish. A failed process could run twice, with a 60-second timeout per attempt. These facts identify possible causes of delay, not a confirmed root cause.

Ordinary videos are outside the current `/streams` request. The current parser does not inspect audio formats.

The investigation must record time to first channel result, time to first visible fresh item, total refresh time, per-channel duration, retries, failures, and resource use. It must compare cold and warm runs with representative channel counts and network conditions. It must distinguish extractor time, network delay, process startup, retries, and UI publication delay. Reports must not include tokens or other secrets.

Evaluate `streamlink` as an alternative to `yt-dlp`. Compare discovery of channel entries, live status, audio-only format detection, pagination, startup cost, resource use, installation, and support on macOS and Windows. A faster playback extractor alone does not establish that it can enumerate channel videos or filter their formats. Record the evidence and any need for another source. Do not select or replace a tool solely on an assumed speed advantage.

Test the `yt-stream` service with representative live streams, recordings, and ordinary videos. Confirm which audio and video formats the service accepts and transcodes. An HTTP acceptance response alone does not prove that audio playback succeeds.

## Requirements

### Fresh results and responsiveness

- Confirm that yt-dlp is available before the extension shows cached streams or the stream grid.
- Show cached results for saved channels while the batch runs. Replace the list once the batch succeeds.
- Target no more than 15 seconds from browse view open or manual refresh to the first visible fresh result. The benchmark must use at least one channel with an available item. Report cold and warm results separately.
- Use five saved channels as normal usage for the benchmark. Define network conditions, operating systems, sample size, and percentile before the team accepts the performance result. Report failures and timeouts separately. Cached items alone do not satisfy the fresh-result target.
- Show refresh progress or an equivalent indication. Keep the cached list visible while the batch is in progress.
- If the batch fails, show an error and offer a manual retry. Do not start per-channel fallback requests.
- Cancel obsolete fetch work when a refresh is superseded or the view closes. Cancellation must not trigger retries or a failure message.

### Audio-capable videos

- Consider ordinary channel videos in addition to live streams and recordings. A qualifying ordinary video has at least one separate audio-only format, as determined by a verified source.
- Hide ordinary videos when format information is unknown or a format check fails. Do not classify them as verified eligible.
- Distinguish ordinary videos from live streams and recordings in the view. Preserve search, filtering, and playback actions for eligible items.
- Verify playback through `yt-stream` before claiming service compatibility. If the service cannot play an eligible video, show a useful failure and do not claim that all eligible formats work.
- Avoid duplicate entries if the discovery sources return the same video. Use the YouTube video ID as the identity.

### Scope and pagination

The product goal is access to all eligible entries, but an unbounded initial fetch must not delay first results. Investigate bounded initial batches and on-demand pagination or an equivalent approach. Define ordering, page size, deduplication, and how the user reaches older entries before implementation. Do not claim complete channel coverage unless the selected source and pagination actually provide it.

## Acceptance scenarios

- With a warm cache, the user opens Browse Streams. After the yt-dlp availability check succeeds, cached items from saved channels appear while the refresh runs.
- One channel is slow. The cached list remains visible until the refresh finishes, then the view replaces the list once.
- The batch fails. The view shows an error and offers a retry without starting per-channel requests.
- A refresh is superseded or the view closes. Its pending work stops, and the view does not report cancellation as a failure.
- A verified ordinary video has a separate audio-only format. It appears as a video and can be sent to the service. End-to-end playback is verified for supported formats.
- A video has no verified audio-only format, or its format information is unknown. The view does not present it as a verified eligible video.
- A benchmark run meets the agreed 15-second first-fresh-result target under the documented conditions. The report also includes completion time and failures.

## Out of scope

- Changes to the `yt-stream` service, except for compatibility investigation and separately agreed work.
- Full offline playback, video downloads, and changes to channel import or export.
- A guarantee that every channel returns an item within 15 seconds under all network conditions.

## Open decisions

1. What network conditions, operating systems, sample size, and percentile define the 15-second target?
2. How many entries will the first batch contain? Will older entries load per channel or across all channels?
3. What behavior is appropriate when `yt-stream` cannot play a format that has a verified audio-only track?
4. Which tool or combination of sources can enumerate entries and verify audio formats within the target? Does Streamlink support the required discovery workflow?
