"use client";

import { useSyncExternalStore } from "react";

export type LanyardPlayback = {
  isPlaying: boolean;
  title?: string;
  artist?: string;
  album?: string;
  albumImageUrl?: string;
  songUrl?: string;
  progressMs: number;
  durationMs: number;
  discordUser?: DiscordUser;
  discordStatus?: "online" | "idle" | "dnd" | "offline";
};

export type DiscordUser = {
  id: string;
  avatar: string | null;
  avatar_decoration_data?: { asset: string } | null;
  username?: string;
  global_name?: string | null;
  public_flags?: number;
  primary_guild?: {
    identity_guild_id: string;
    badge: string;
    tag: string;
  } | null;
};

type LanyardResponse = {
  data?: {
    listening_to_spotify?: boolean;
    discord_user?: DiscordUser;
    discord_status?: "online" | "idle" | "dnd" | "offline";
    spotify?: {
      song: string;
      artist: string;
      album: string;
      album_art_url: string;
      track_id: string;
      timestamps: {
        start: number;
        end: number;
      };
    } | null;
  };
};

const lanyardUrl = "https://api.lanyard.rest/v1/users/998460294458265672";
const pollIntervalMs = 10_000;
const initialPlayback: LanyardPlayback = {
  isPlaying: false,
  progressMs: 0,
  durationMs: 0,
};

let playback = initialPlayback;
const listeners = new Set<() => void>();
let pollId: number | undefined;
let timerId: number | undefined;
let controller: AbortController | undefined;
let consecutiveNotPlaying = 0;
const notPlayingGracePolls = 2;

function publish(nextPlayback: LanyardPlayback) {
  playback = nextPlayback;
  listeners.forEach((listener) => listener());
  syncProgressTimer();
}

function syncProgressTimer() {
  if (playback.isPlaying && timerId === undefined) {
    timerId = window.setInterval(() => {
      if (!playback.isPlaying) return;

      const nextProgress = Math.min(playback.progressMs + 1000, playback.durationMs);
      playback = { ...playback, progressMs: nextProgress };
      listeners.forEach((listener) => listener());

      if (nextProgress >= playback.durationMs && timerId !== undefined) {
        window.clearInterval(timerId);
        timerId = undefined;
        void pollLanyard();
      }
    }, 1000);
  } else if (!playback.isPlaying && timerId !== undefined) {
    window.clearInterval(timerId);
    timerId = undefined;
  }
}

async function pollLanyard() {
  controller?.abort();
  const currentController = new AbortController();
  controller = currentController;

  try {
    const response = await fetch(lanyardUrl, {
      cache: "no-store",
      signal: currentController.signal,
    });
    if (!response.ok) throw new Error("Lanyard status unavailable");

    const payload: LanyardResponse = await response.json();
    if (currentController.signal.aborted) return;

    const spotify = payload?.data?.spotify;
    const profile = {
      discordUser: payload?.data?.discord_user ?? playback.discordUser,
      discordStatus: payload?.data?.discord_status ?? playback.discordStatus ?? "offline",
    };

    if (!payload?.data?.listening_to_spotify || !spotify) {
      consecutiveNotPlaying += 1;
      // Avoid flickering during brief track transitions or Discord presence hiccups
      if (playback.isPlaying && consecutiveNotPlaying < notPlayingGracePolls) {
        publish({ ...playback, ...profile });
        return;
      }
      publish({ ...initialPlayback, ...profile });
      return;
    }

    consecutiveNotPlaying = 0;
    const durationMs = Math.max(0, spotify.timestamps.end - spotify.timestamps.start);
    publish({
      isPlaying: true,
      title: spotify.song,
      artist: spotify.artist.replace(/;\s*/g, ", "),
      album: spotify.album,
      albumImageUrl: spotify.album_art_url,
      songUrl: `https://open.spotify.com/track/${spotify.track_id}`,
      progressMs: Math.min(
        Math.max(0, Date.now() - spotify.timestamps.start),
        durationMs
      ),
      durationMs,
      ...profile,
    });
  } catch {
    // Keep last known playback/profile on transient network errors or aborted polls
    if (currentController.signal.aborted) return;
  }
}

function start() {
  void pollLanyard();
  pollId = window.setInterval(() => void pollLanyard(), pollIntervalMs);
}

function stop() {
  if (pollId !== undefined) window.clearInterval(pollId);
  if (timerId !== undefined) window.clearInterval(timerId);
  pollId = undefined;
  timerId = undefined;
  controller?.abort();
  controller = undefined;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) start();

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stop();
  };
}

function getSnapshot() {
  return playback;
}

function getServerSnapshot() {
  return initialPlayback;
}

export function useLanyardSpotify() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
