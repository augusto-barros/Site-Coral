"use client";

import { useEffect, useRef, useCallback } from "react";

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          videoId: string;
          width?: number;
          height?: number;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
            onStateChange?: (event: { data: number; target: YTPlayer }) => void;
          };
        }
      ) => YTPlayer;
      PlayerState?: {
        UNSTARTED: number;
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
        CUED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
}

type YouTubeAudioPlayerProps = {
  videoId: string;
  playing: boolean;
  volume: number;
  muted: boolean;
  currentTime: number;
  /** Ref to current playing state so late-ready players can start when they become ready */
  playingRef?: React.RefObject<boolean>;
  onReady?: () => void;
  onStateChange?: (state: number) => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
};

const API_SCRIPT = "https://www.youtube.com/iframe_api";

function loadYouTubeAPI(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();

  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${API_SCRIPT}"]`)) {
      if (window.YT?.Player) {
        resolve();
        return;
      }
      const check = setInterval(() => {
        if (window.YT?.Player) {
          clearInterval(check);
          resolve();
        }
      }, 50);
      return;
    }

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      resolve();
    };

    const script = document.createElement("script");
    script.src = API_SCRIPT;
    script.async = true;
    document.head.appendChild(script);
  });
}

const CONTAINER_ID_PREFIX = "yt-audio-player";

export function YouTubeAudioPlayer({
  videoId,
  playing,
  volume,
  muted,
  currentTime,
  playingRef,
  onReady,
  onStateChange,
  onTimeUpdate,
}: YouTubeAudioPlayerProps) {
  const containerId = `${CONTAINER_ID_PREFIX}-${videoId}`;
  const playerRef = useRef<YTPlayer | null>(null);
  const tickRef = useRef<number | null>(null);

  const effectiveVolume = muted ? 0 : Math.round(volume * 100);

  const stopTick = useCallback(() => {
    if (tickRef.current) {
      cancelAnimationFrame(tickRef.current);
      tickRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!videoId) return;

    let cancelled = false;

    loadYouTubeAPI().then(() => {
      if (cancelled) return;

      const container = document.getElementById(containerId);
      if (!container || cancelled) return;

      const player = new window.YT!.Player(containerId, {
        videoId,
        width: 200,
        height: 200,
        playerVars: {
          playsinline: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            playerRef.current = event.target;
            onReady?.();
            if (playingRef?.current) {
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            onStateChange?.(event.data);

            if (event.data === window.YT?.PlayerState?.PLAYING) {
              const tick = () => {
                const p = playerRef.current;
                if (!p || cancelled) return;
                const state = p.getPlayerState();
                if (state === window.YT?.PlayerState?.PLAYING) {
                  onTimeUpdate?.(p.getCurrentTime(), p.getDuration());
                }
                tickRef.current = requestAnimationFrame(tick);
              };
              tickRef.current = requestAnimationFrame(tick);
            } else {
              stopTick();
            }
          },
        },
      });

      return () => {
        cancelled = true;
        stopTick();
        playerRef.current = null;
      };
    });
  }, [videoId, containerId, onReady, onStateChange, onTimeUpdate, stopTick, playingRef]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    player.setVolume(effectiveVolume);
  }, [effectiveVolume]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    if (playing) {
      player.playVideo();
    } else {
      player.pauseVideo();
    }
  }, [playing]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !playing) return;

    const now = player.getCurrentTime();
    if (Math.abs(now - currentTime) > 1) {
      player.seekTo(currentTime, true);
    }
  }, [currentTime, playing]);

  useEffect(() => {
    return () => {
      stopTick();
      playerRef.current = null;
    };
  }, [stopTick]);

  return (
    <div
      id={containerId}
      className="absolute left-[-9999px] top-0 h-[200px] w-[200px] overflow-hidden"
      aria-hidden
    />
  );
}
