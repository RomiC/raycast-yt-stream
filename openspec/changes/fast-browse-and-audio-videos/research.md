# Investigation: Stream discovery and audio formats

## Scope

These preliminary checks use the five public channels supplied for the PRD. They do not measure Raycast rendering or `yt-stream` playback. The later Raycast traces report subprocess and publication timings. The evidence does not establish the cause of every reported multi-minute delay.

## Baseline discovery path

Before this change, the extension started one `yt-dlp` process per channel. Each process requested up to 20 entries from `/streams`. The view waited for all processes to finish. A failed process got one retry, and each attempt had a 60-second timeout.

The local Homebrew `yt-dlp` installation is not linked into `/opt/homebrew/bin`. The measurements below used `/opt/homebrew/opt/yt-dlp/bin/yt-dlp`, version `2026.12.12`, on macOS arm64. The extension also has a managed binary, version `2026.11.23`. The Raycast process must report which copy it actually resolves.

Two runs started five concurrent commands with the extension's arguments: `--flat-playlist --dump-json --playlist-end 20`. The first run used the supplied channel IDs or handles and `/streams` URLs. The second repeated those requests. All commands exited successfully.

| Channel                    | Entries | Run 1, seconds | Run 2, seconds |
| -------------------------- | ------: | -------------: | -------------: |
| `UCSJ4gkVC6NrvII8umztf0Ow` |      20 |           0.80 |           0.91 |
| `UCwVQIkAtyZzQSA-OY1rsGig` |      10 |           0.99 |           0.98 |
| `@chillflow09`             |       2 |           1.84 |           0.86 |
| `@ChillLab01`              |      10 |           2.84 |           0.85 |
| `@CosmicHippoSounds`       |       6 |           4.59 |           0.79 |

Times are per-process wall times from `/usr/bin/time -p`. The first run's slowest process took 4.59 seconds and the second run's slowest took 0.98 seconds. These are not measurements of time to first visible result or end-to-end view load. Cache state, network conditions, and background load were not controlled. Two runs do not establish a percentile or a cold-versus-warm benchmark.

### Managed binary comparison

The user confirmed that only the first two channels are currently saved. Two concurrent requests for those channels used the extension's managed binary and the same playlist arguments. The first run took 18.19 seconds for each channel. The second took 18.77 and 18.68 seconds. All four requests succeeded.

The managed binary also took 9.61 and 15.37 seconds for two separate `--version` calls. A Homebrew `--version` call took 0.68 seconds. A later single managed `--version` call took 9.85 seconds. Four concurrent managed `--version` calls took 34.56, 34.81, 34.68, and 34.96 seconds. These commands do not fetch playlists, so their delay shows significant executable overhead under these conditions. It does not identify the underlying operating-system or packaging mechanism.

### Raycast development trace

The user opened Browse Streams in Raycast development mode with the two saved channels. The instrumentation reported two overlapping fetch runs. Each run started one managed `yt-dlp` process per channel, for four processes in total. All four attempts succeeded in about 38.1–38.5 seconds, and the results were published about 38.5 seconds after the runs started. No attempts retried or timed out.

The managed binary's concurrent `--version` measurements reproduce most of that delay without YouTube requests. The evidence identifies slow managed-executable startup under concurrent load as a significant contributor in this sample. React development-mode effect replay is a possible explanation for the duplicate fetch runs, but it is not confirmed. The executable startup mechanism also remains unconfirmed. The measurements do not explain every previously observed multi-minute refresh.

### Cancellation experiment

An early prototype connected the promise hook's abort signal to the tool probe and each channel subprocess. Cancelled work did not retry or publish a completed result. Automated checks at that stage covered cancellation before launch, during the probe, during a child process, and across two concurrent child processes. They used simulated child commands, not the managed `yt-dlp` binary. Windows verification remains open.

A second Raycast development trace showed two fetch runs. The first was cancelled after 7 ms, before it launched channel subprocesses. The second started two managed processes. Both succeeded after 17.60 and 17.73 seconds, and the result was published after 17.75 seconds. This confirms cancellation avoided the duplicated channel processes in that run, but it does not meet the latency target.

### One process for multiple channels

A single managed `yt-dlp` process accepted both saved channel URLs with the same playlist arguments. It returned 30 entries in 10.45 seconds. Each returned entry in this sample carried the corresponding channel ID as `playlist_id`.

A separate run passed all five supplied channel URLs to one process. It returned 48 entries in 11.16 seconds, with a channel ID in each returned entry's `playlist_id`. In another two-channel run, a Node process read stdout line by line. It received the first entry for each channel after 10.05 and 10.33 seconds, and the process exited after 10.40 seconds.

These are single successful CLI samples, not Raycast measurements or a percentile. A separate CLI check combined an invalid channel with a valid channel and `--ignore-errors`. The command returned an entry for the valid channel and exited with status 1. This is one failure case, not a complete survey of `yt-dlp` error behavior.

An earlier prototype read batch output incrementally and fell back to the existing per-channel fetch on batch failure. It retained cached entries while fresh results arrived. When a channel failed in the fallback, it retained its cached streams and labeled them as cached. Automated tests covered batch failure, fallback, partial channel failure, and cancellation without fallback. These tests used simulated tool processes.

The user chose a stable grid instead of incremental updates. The current approach keeps cached results visible until the batch finishes, then replaces the list once. It collects the complete process output before parsing. If the batch fails, the view shows an error and offers a manual retry. It does not start per-channel fallback requests.

A Raycast development run with two saved channels cancelled the first run after 4 ms. The second started one managed process, received the first fresh entry after 10.125 seconds, and completed after 10.503 seconds with 30 streams and no reported failures.

A subsequent Raycast development run with all five supplied channels cancelled the first run after 7 ms. The second started one managed batch process, received the first fresh entry after 9.940 seconds, and completed after 11.031 seconds with 48 streams and no reported failures. The first-entry measurements record arrival in the extension, not the time of the first visible grid update. These individual successful samples do not establish a percentile. Error recovery and cancellation of the managed process tree remain to be verified.

A macOS process sample showed the managed executable's parent waiting for a child while the child loaded Python modules. This identifies work during startup, not the specific reason that startup is slow.

One macOS cancellation check started the managed executable with `--version` and aborted it after observing its direct child. Both parent and child exited. This single startup check does not verify cancellation during a live fetch, deeper descendants, repeated runs, or Windows.

### Next checks

- Determine why the development session starts two fetch runs and whether the same behavior occurs outside development mode.
- Evaluate one-process multi-channel discovery, including batch failure handling and manual retry.
- Investigate the managed executable's startup overhead and compare alternative distribution or reuse strategies on macOS and Windows.
- Verify cancellation of the managed executable during a live fetch, including descendants, on macOS and Windows.
- Repeat under documented conditions and include failed and timed-out attempts. Do not treat successful fast samples as proof that the reported delay is fixed.

## Ordinary videos and formats

A flat request for the five newest entries on `@chillflow09/videos` returned five ordinary video entries in 0.82 seconds. Those flat entries did not contain populated `formats` arrays, so this sample cannot establish audio-only eligibility from flat metadata.

A separate full metadata request for video `OOPdXsroXUk`, using `--dump-single-json --skip-download --no-playlist`, took 5.28 seconds. Its result contained 49 formats, including seven with `vcodec` equal to `none` and `acodec` not equal to `none`. This checks one eligible example only. It does not prove that `yt-stream` can play any of those formats, and it does not characterize the cost of checking many videos.

## Streamlink source review

The [Streamlink YouTube plugin](https://github.com/streamlink/streamlink/blob/390dead0ffec9d69dd4629b05672c1f257d41c35/src/streamlink/plugins/youtube.py) describes live content and states that VOD content and protected videos are unsupported. Its channel handler extracts a first video ID from the channel page rather than returning an enumerable channel catalog. Its implementation can expose some direct adaptive audio streams, but that does not establish support for all ordinary videos or channel-wide audio-format discovery.

This is a source review of the linked revision, not a local Streamlink benchmark. Streamlink was not installed on this machine. Test representative inputs before ruling out a hybrid approach. Do not assume that Streamlink alone can replace playlist discovery or VOD format checks.

## Open evidence

- The cause of duplicate development fetches and the managed executable's startup overhead.
- Streamlink measurements for supported inputs and both target platforms.
- A representative sample size, network conditions, and percentile for the 15-second target.

The user reports no playback problem. Playback testing is not part of the current slow-fetch investigation.
