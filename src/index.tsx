import {
  Action,
  ActionPanel,
  Grid,
  Icon,
  Keyboard,
  LaunchType,
  Toast,
  launchCommand,
  open,
  showToast,
} from "@raycast/api";
import { useCachedPromise, useFrecencySorting } from "@raycast/utils";
import { useState } from "react";
import { YtDlpInstall } from "./components/ytdlp-install";
import { getServiceConfig, startStream } from "./lib/api";
import { useChannels } from "./hooks/use-channels";
import { toUserMessage } from "./lib/errors";
import { fetchStreams, isYtDlpReady } from "./lib/ytdlp";
import { StreamState, type Channel, type Stream } from "./lib/types";

const STATE_ORDER: Record<StreamState, number> = { [StreamState.Live]: 0, [StreamState.Recording]: 1 };

// Grid items only accept an icon accessory, so the state is carried by the icon plus its tooltip.
const STATE_BADGE: Record<StreamState, { icon: Icon; tooltip: string }> = {
  [StreamState.Live]: { icon: Icon.Livestream, tooltip: "LIVE" },
  [StreamState.Recording]: { icon: Icon.Clock, tooltip: "RECORDING" },
};

const STATE_TITLE: Record<StreamState, string> = {
  [StreamState.Live]: "Live",
  [StreamState.Recording]: "Recordings",
};

/** One control carries both dimensions: the state, optionally narrowed to a single channel. */
type Filter = { state: StreamState | "all"; channelId: string | null };

const ANY_FILTER: Filter = { state: "all", channelId: null };

function serializeFilter(filter: Filter): string {
  return `${filter.state}|${filter.channelId ?? "all"}`;
}

function parseFilter(value: string): Filter {
  const [state, channelId] = value.split("|");
  return { state: state as Filter["state"], channelId: channelId === "all" ? null : channelId };
}

type GroupDimension = "channel" | "state";
type Group = { key: string; title: string; streams: Stream[] };

/** Whichever dimension is not filtered becomes the grouping, so both are always represented. */
function groupStreams(streams: Stream[], dimension: GroupDimension): Group[] {
  const groups = new Map<string, Group>();
  for (const stream of streams) {
    const [key, title] =
      dimension === "channel" ? [stream.channelId, stream.channelName] : [stream.state, STATE_TITLE[stream.state]];

    const group = groups.get(key) ?? { key, title, streams: [] };
    group.streams.push(stream);
    groups.set(key, group);
  }
  return [...groups.values()];
}

type BrowseData = { streams: Stream[]; failedChannels: number; ytDlpReady: boolean };

async function loadStreams(channels: Channel[]): Promise<BrowseData> {
  if (channels.length > 0 && !(await isYtDlpReady())) {
    return { streams: [], failedChannels: 0, ytDlpReady: false };
  }

  const results = await Promise.allSettled(channels.map((channel) => fetchStreams(channel)));

  const streams = results.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
  streams.sort((a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state]);

  const failedChannels = results.filter((result) => result.status === "rejected").length;
  return { streams, failedChannels, ytDlpReady: true };
}

export default function BrowseStreams() {
  const { data: channels, isLoading: channelsLoading, error: channelsError } = useChannels();
  if (channelsError) {
    return <LoadErrorEmptyView title="Could not load your channels" error={channelsError} />;
  }
  if (channelsLoading || !channels) return <Grid isLoading />;
  if (channels.length === 0) {
    return <NoChannelsEmptyView />;
  }

  return <BrowseGrid channels={channels} />;
}

function BrowseGrid({ channels }: { channels: Channel[] }) {
  const [filter, setFilter] = useState<Filter>(ANY_FILTER);
  const { data, isLoading, error, revalidate } = useCachedPromise(loadStreams, [channels], {
    onData: (result) => {
      if (result.failedChannels > 0) {
        showToast({
          style: Toast.Style.Failure,
          title: `${result.failedChannels} channel(s) could not be loaded`,
          message: "The other channels are still shown.",
        });
      }
    },
  });

  // Streams the user opens often float to the top; the rest keep the live-first order.
  const { data: streams, visitItem } = useFrecencySorting(data?.streams, {
    namespace: "streams",
    key: (stream) => stream.videoId,
    sortUnvisited: (a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state],
  });

  const [isStarting, setIsStarting] = useState(false);

  async function start(stream: Stream) {
    const toast = await showToast({ style: Toast.Style.Animated, title: "Starting stream", message: stream.title });
    let token: string | undefined;

    setIsStarting(true);
    try {
      const config = getServiceConfig();
      token = config.token;
      await startStream(stream.videoId, config);
      await visitItem(stream);
      toast.style = Toast.Style.Success;
      toast.title = "Stream started";
    } catch (failure) {
      toast.style = Toast.Style.Failure;
      toast.title = "Could not start the stream";
      toast.message = toUserMessage(failure, token ? [token] : []);
    } finally {
      setIsStarting(false);
    }
  }

  if (error) {
    return <LoadErrorEmptyView title="Could not load your streams" error={error} />;
  }

  if (!isLoading && data?.ytDlpReady === false) {
    return <YtDlpInstall onInstalled={revalidate} />;
  }

  const visible = streams.filter(
    (stream) =>
      (filter.state === "all" || stream.state === filter.state) &&
      (filter.channelId === null || stream.channelId === filter.channelId),
  );
  const groups = groupStreams(visible, filter.channelId ? "state" : "channel");
  return (
    <Grid
      isLoading={isLoading || isStarting}
      columns={3}
      aspectRatio="16/9"
      fit={Grid.Fit.Fill}
      inset={Grid.Inset.Zero}
      searchBarPlaceholder="Search streams"
      searchBarAccessory={<StreamFilter channels={channels} filter={filter} onChange={setFilter} />}
    >
      {!isLoading && streams.length === 0 && filter.channelId === null && filter.state === "all" ? (
        <NoStreamsEmptyView onRefresh={revalidate} />
      ) : null}
      {!isLoading &&
      visible.length === 0 &&
      (streams.length > 0 || filter.channelId !== null || filter.state !== "all") ? (
        <NoFilterMatchesEmptyView onShowAll={() => setFilter(ANY_FILTER)} />
      ) : null}
      {groups.map((group) => (
        <Grid.Section key={group.key} title={group.title} subtitle={`${group.streams.length}`}>
          {group.streams.map((stream) => (
            <Grid.Item
              key={stream.videoId}
              content={{ source: stream.thumbnail }}
              title={stream.title}
              subtitle={stream.channelName}
              keywords={[stream.channelName, STATE_BADGE[stream.state].tooltip]}
              accessory={STATE_BADGE[stream.state]}
              actions={
                <ActionPanel>
                  <Action title="Start Stream" icon={Icon.PlayFilled} onAction={() => start(stream)} />
                  <Action
                    title="Open in Browser"
                    icon={Icon.Globe}
                    onAction={() => {
                      visitItem(stream);
                      void open(`https://youtu.be/${stream.videoId}`);
                    }}
                  />
                  <Action.CopyToClipboard
                    title="Copy URL"
                    content={`https://youtu.be/${stream.videoId}`}
                    shortcut={Keyboard.Shortcut.Common.Copy}
                  />
                  <Action
                    title="Refresh"
                    icon={Icon.ArrowClockwise}
                    onAction={revalidate}
                    shortcut={Keyboard.Shortcut.Common.Refresh}
                  />
                </ActionPanel>
              }
            />
          ))}
        </Grid.Section>
      ))}
    </Grid>
  );
}

function StreamFilter({
  channels,
  filter,
  onChange,
}: {
  channels: Channel[];
  filter: Filter;
  onChange: (filter: Filter) => void;
}) {
  return (
    <Grid.Dropdown
      tooltip="Filter Streams"
      value={serializeFilter(filter)}
      onChange={(value) => onChange(parseFilter(value))}
    >
      <Grid.Dropdown.Item value={serializeFilter(ANY_FILTER)} title="All Streams" icon={Icon.Video} />
      {channels.length > 0 ? (
        <Grid.Dropdown.Section title="Channels">
          {channels.map((channel) => (
            <Grid.Dropdown.Item
              key={channel.channelId}
              value={serializeFilter({ state: "all", channelId: channel.channelId })}
              title={channel.name}
              icon={Icon.Person}
            />
          ))}
        </Grid.Dropdown.Section>
      ) : null}
      <Grid.Dropdown.Section title="By State">
        {[StreamState.Live, StreamState.Recording].map((state) => (
          <Grid.Dropdown.Item
            key={state}
            value={serializeFilter({ state, channelId: null })}
            title={STATE_TITLE[state]}
            icon={STATE_BADGE[state].icon}
          />
        ))}
      </Grid.Dropdown.Section>
    </Grid.Dropdown>
  );
}

function LoadErrorEmptyView({ title, error }: { title: string; error: unknown }) {
  return (
    <Grid>
      <Grid.EmptyView
        icon={Icon.Warning}
        title={title}
        description={`${toUserMessage(error)} Reopen Browse Streams to try again.`}
      />
    </Grid>
  );
}

function NoChannelsEmptyView() {
  return (
    <Grid>
      <Grid.EmptyView
        icon={Icon.Video}
        title="No channels yet"
        description="Add a channel using Manage Channels, then reopen Browse Streams."
        actions={
          <ActionPanel>
            <Action
              title="Open Manage Channels"
              icon={Icon.Person}
              onAction={() => launchCommand({ name: "manage-channels", type: LaunchType.UserInitiated })}
            />
          </ActionPanel>
        }
      />
    </Grid>
  );
}

function NoStreamsEmptyView({ onRefresh }: { onRefresh: () => void }) {
  return (
    <Grid.EmptyView
      icon={Icon.Video}
      title="No streams found"
      description="Your channels have no recent streams."
      actions={
        <ActionPanel>
          <Action title="Refresh" icon={Icon.ArrowClockwise} onAction={onRefresh} />
        </ActionPanel>
      }
    />
  );
}

function NoFilterMatchesEmptyView({ onShowAll }: { onShowAll: () => void }) {
  return (
    <Grid.EmptyView
      icon={Icon.Filter}
      title="No streams for this filter"
      description="Nothing matches the selected filter."
      actions={
        <ActionPanel>
          <Action title="Show All Streams" icon={Icon.XMarkCircle} onAction={onShowAll} />
        </ActionPanel>
      }
    />
  );
}
