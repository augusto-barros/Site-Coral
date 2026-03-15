"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import type { TrackKey } from "@/types/song";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { TrackControl } from "@/components/TrackControl";
import { PlayerControls } from "@/components/PlayerControls";
import { YouTubeAudioPlayer } from "@/components/YouTubeAudioPlayer";
import { getYouTubeVideoId, isYouTubeUrl } from "@/lib/youtube";
import { toast } from "sonner";

type AudioMixerProps = {
  tracks: Partial<Record<TrackKey, string>>;
};

const trackOrder: { key: TrackKey; label: string; allowSolo: boolean }[] = [
  { key: "soprano", label: "Soprano", allowSolo: true },
  { key: "alto", label: "Alto", allowSolo: true },
  { key: "tenor", label: "Tenor", allowSolo: true },
  { key: "bass", label: "Baixo", allowSolo: true },
  { key: "piano", label: "Piano", allowSolo: false },
];

function createBooleanMap(defaultValue: boolean) {
  return trackOrder.reduce(
    (acc, item) => {
      acc[item.key] = defaultValue;
      return acc;
    },
    {} as Record<TrackKey, boolean>
  );
}

export function AudioMixer({ tracks }: AudioMixerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [muted, setMuted] = useState<Record<TrackKey, boolean>>(
    createBooleanMap(false)
  );
  const [soloed, setSoloed] = useState<Record<TrackKey, boolean>>(
    createBooleanMap(false)
  );
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [loopStart, setLoopStart] = useState(0);
  const [loopEnd, setLoopEnd] = useState(0);
  const [youtubeReadyCount, setYoutubeReadyCount] = useState(0);
  const [retryKey, setRetryKey] = useState(0);
  const isPlayingRef = useRef(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const buffersRef = useRef<Record<TrackKey, AudioBuffer | null>>(
    trackOrder.reduce(
      (acc, item) => {
        acc[item.key] = null;
        return acc;
      },
      {} as Record<TrackKey, AudioBuffer | null>
    )
  );
  const gainsRef = useRef<Record<TrackKey, GainNode | null>>(
    trackOrder.reduce(
      (acc, item) => {
        acc[item.key] = null;
        return acc;
      },
      {} as Record<TrackKey, GainNode | null>
    )
  );
  const sourcesRef = useRef<Record<TrackKey, AudioBufferSourceNode | null>>(
    trackOrder.reduce(
      (acc, item) => {
        acc[item.key] = null;
        return acc;
      },
      {} as Record<TrackKey, AudioBufferSourceNode | null>
    )
  );
  const startTimeRef = useRef(0);
  const offsetRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const soloActive = trackOrder.some((item) => soloed[item.key]);

  const { isYouTubeMode, activeTracks, videoIdToTracks } = useMemo(() => {
    const withUrl = trackOrder.filter((t) => tracks[t.key]?.trim());
    const hasYouTube = withUrl.some((t) => isYouTubeUrl(tracks[t.key] ?? ""));
    const videoIdMap = new Map<string, TrackKey[]>();

    withUrl.forEach((t) => {
      const url = tracks[t.key] ?? "";
      const videoId = getYouTubeVideoId(url);
      if (videoId) {
        const existing = videoIdMap.get(videoId) ?? [];
        existing.push(t.key);
        videoIdMap.set(videoId, existing);
      }
    });

    return {
      isYouTubeMode: hasYouTube && withUrl.length > 0,
      activeTracks: withUrl,
      videoIdToTracks: videoIdMap,
    };
  }, [tracks]);

  function computeGain(trackKey: TrackKey) {
    if (soloActive) {
      return soloed[trackKey] ? 1 : 0;
    }
    return muted[trackKey] ? 0 : 1;
  }

  function computePlayerVolume(videoId: string): number {
    const trackKeys = videoIdToTracks.get(videoId) ?? [];
    if (trackKeys.length === 0) return 0;

    if (soloActive) {
      const anySoloed = trackKeys.some((k) => soloed[k]);
      return anySoloed ? 1 : 0;
    }

    const allMuted = trackKeys.every((k) => muted[k]);
    return allMuted ? 0 : 1;
  }

  function stopSources() {
    trackOrder.forEach((item) => {
      const source = sourcesRef.current[item.key];
      if (source) {
        try {
          source.stop();
        } catch {
          // no-op
        }
      }
      sourcesRef.current[item.key] = null;
      gainsRef.current[item.key] = null;
    });
  }

  function updateGains() {
    const ctx = audioContextRef.current;
    if (!ctx) return;
    trackOrder.forEach((item) => {
      const gain = gainsRef.current[item.key];
      if (!gain) return;
      const target = computeGain(item.key);
      gain.gain.setTargetAtTime(target, ctx.currentTime, 0.01);
    });
  }

  async function startPlayback() {
    if (isYouTubeMode) {
      if (error) return;
      isPlayingRef.current = true;
      setIsPlaying(true);
      return;
    }

    if (loading || error) return;

    let ctx = audioContextRef.current;
    if (!ctx) {
      ctx = new AudioContext();
      audioContextRef.current = ctx;
    }
    await ctx.resume();

    stopSources();

    const masterGain = masterGainRef.current ?? ctx.createGain();
    masterGain.gain.setValueAtTime(1, ctx.currentTime);
    masterGain.connect(ctx.destination);
    masterGainRef.current = masterGain;

    trackOrder.forEach((item) => {
      const buffer = buffersRef.current[item.key];
      if (!buffer) return;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const gainNode = ctx.createGain();
      gainNode.gain.value = computeGain(item.key);
      source.connect(gainNode).connect(masterGain);
      source.start(0, offsetRef.current);
      sourcesRef.current[item.key] = source;
      gainsRef.current[item.key] = gainNode;
    });

    startTimeRef.current = ctx.currentTime - offsetRef.current;
    setIsPlaying(true);
  }

  function pausePlayback() {
    if (isYouTubeMode) {
      isPlayingRef.current = false;
      setIsPlaying(false);
      return;
    }

    const ctx = audioContextRef.current;
    if (ctx) {
      offsetRef.current = Math.min(
        Math.max(ctx.currentTime - startTimeRef.current, 0),
        duration
      );
    }
    stopSources();
    setIsPlaying(false);
  }

  function togglePlayback() {
    if (isPlaying) {
      pausePlayback();
    } else {
      startPlayback();
    }
  }

  function seek(time: number) {
    const clamped = Math.min(Math.max(time, 0), duration || 0);
    offsetRef.current = clamped;
    setCurrentTime(clamped);
    if (isPlaying && !isYouTubeMode) {
      startPlayback();
    }
  }

  useEffect(() => {
    if (!isYouTubeMode) updateGains();
  }, [muted, soloed, isYouTubeMode]);

  useEffect(() => {
    if (!isPlaying || isYouTubeMode) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = () => {
      const ctx = audioContextRef.current;
      if (!ctx) return;
      const time = Math.min(ctx.currentTime - startTimeRef.current, duration);
      setCurrentTime(time);

      if (loopEnabled && loopEnd > loopStart && time >= loopEnd) {
        seek(loopStart);
        return;
      }

      if (time >= duration && duration > 0) {
        pausePlayback();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, duration, loopEnabled, loopEnd, loopStart, isYouTubeMode]);

  useEffect(() => {
    if (isYouTubeMode) {
      setLoading(true);
      setError(null);
      setYoutubeReadyCount(0);
      const totalPlayers = videoIdToTracks.size;
      if (totalPlayers === 0) {
        setError("Áudio indisponível. Configure as faixas com links do YouTube.");
        setLoading(false);
        return;
      }
      const fallback = setTimeout(() => setLoading(false), 4000);
      return () => clearTimeout(fallback);
    }

    let cancelled = false;

    async function loadTracks() {
      setLoading(true);
      setError(null);
      pausePlayback();

      try {
        const ctx = audioContextRef.current ?? new AudioContext();
        audioContextRef.current = ctx;

        const entries = await Promise.all(
          trackOrder.map(async (item) => {
            const url = tracks[item.key];
            if (!url?.trim()) return [item.key, null] as const;
            try {
              const response = await fetch(url);
              if (!response.ok) throw new Error("Falha ao carregar áudio");
              const arrayBuffer = await response.arrayBuffer();
              const buffer = await ctx.decodeAudioData(arrayBuffer);
              return [item.key, buffer] as const;
            } catch {
              return [item.key, null] as const;
            }
          })
        );

        if (cancelled) return;

        const nextBuffers = entries.reduce(
          (acc, [key, buffer]) => {
            acc[key] = buffer;
            return acc;
          },
          {} as Record<TrackKey, AudioBuffer | null>
        );

        buffersRef.current = nextBuffers;
        const durations = Object.values(nextBuffers)
          .filter((buffer): buffer is AudioBuffer => Boolean(buffer))
          .map((buffer) => buffer.duration);
        const nextDuration = durations.length ? Math.max(...durations) : 0;
        setDuration(nextDuration);
        setCurrentTime(0);
        offsetRef.current = 0;

        if (!durations.length) {
          setError("Áudio indisponível. Adicione as faixas em /public/audio.");
        }
      } catch (err) {
        if (!cancelled) {
          setError("Áudio indisponível. Adicione as faixas em /public/audio.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadTracks();

    return () => {
      cancelled = true;
      stopSources();
      if (audioContextRef.current) {
        void audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracks, isYouTubeMode, videoIdToTracks.size, retryKey]);

  const handleYoutubeReady = () => {
    setYoutubeReadyCount((c) => {
      const next = c + 1;
      if (next >= 1) {
        setLoading(false);
      }
      return next;
    });
  };

  const handleYoutubeTimeUpdate = (newCurrentTime: number, newDuration: number) => {
    setCurrentTime(newCurrentTime);
    if (newDuration > 0 && duration !== newDuration) {
      setDuration(newDuration);
    }

    if (loopEnabled && loopEnd > loopStart && newCurrentTime >= loopEnd) {
      seek(loopStart);
    }
  };

  const handleYoutubeStateChange = (state: number) => {
    if (state === 0) {
      pausePlayback();
    }
  };

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const { soloSummary, mutedSummary } = useMemo(() => {
    const soloLabels = activeTracks
      .filter((track) => soloed[track.key])
      .map((track) => track.label);
    const mutedLabels = activeTracks
      .filter((track) => muted[track.key])
      .map((track) => track.label);

    return {
      soloSummary: soloLabels.length
        ? `Solo: ${soloLabels.join(", ")}`
        : "Sem solo ativo",
      mutedSummary: mutedLabels.length
        ? `Silenciados: ${mutedLabels.join(", ")}`
        : "Nenhuma voz silenciada",
    };
  }, [activeTracks, soloed, muted]);

  return (
    <section className="space-y-4">
      {isYouTubeMode &&
        Array.from(videoIdToTracks.keys()).map((videoId) => (
          <YouTubeAudioPlayer
            key={videoId}
            videoId={videoId}
            playing={isPlaying}
            volume={computePlayerVolume(videoId)}
            muted={computePlayerVolume(videoId) === 0}
            currentTime={currentTime}
            playingRef={isPlayingRef}
            onReady={handleYoutubeReady}
            onStateChange={handleYoutubeStateChange}
            onTimeUpdate={handleYoutubeTimeUpdate}
          />
        ))}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-wide">
            Mesa de Vozes
          </h2>
          <p className="text-sm text-muted-foreground">
            Misture ou isole as vozes com um toque suave.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {soloSummary} | {mutedSummary}
          </p>
        </div>
        {loading ? (
          <span className="flex animate-pulse items-center gap-1.5 text-xs uppercase tracking-[0.3em] text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" />
            Carregando
          </span>
        ) : null}
      </div>

      <PlayerControls
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        onPlayPause={togglePlayback}
        onSeek={seek}
      />

      <div className="rounded-2xl border border-border/80 bg-card/90 p-4 paper-shadow">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Repetição
          </p>
          <Button
            variant={loopEnabled ? "default" : "outline"}
            onClick={() => setLoopEnabled((prev) => !prev)}
            size="lg"
            className="min-h-[44px] rounded-full px-4 text-xs font-semibold uppercase tracking-[0.3em]"
          >
            {loopEnabled ? "Ligado" : "Desligado"}
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setLoopStart(currentTime)}
            size="lg"
            className="min-h-[44px] rounded-full px-4 text-xs font-semibold uppercase tracking-[0.3em]"
          >
            Marcar Início
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (currentTime > loopStart) {
                setLoopEnd(currentTime);
              } else {
                toast.warning("O fim do loop deve ser depois do início");
              }
            }}
            size="lg"
            className="min-h-[44px] rounded-full px-4 text-xs font-semibold uppercase tracking-[0.3em]"
          >
            Marcar Fim
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setLoopEnabled(false);
              setLoopStart(0);
              setLoopEnd(0);
            }}
            size="lg"
            className="min-h-[44px] rounded-full px-4 text-xs font-semibold uppercase tracking-[0.3em]"
          >
            Limpar
          </Button>
          {(loopStart > 0 || loopEnd > 0) && (
            <div className="text-sm text-muted-foreground">
              {loopStart.toFixed(1)}s - {loopEnd.toFixed(1)}s
            </div>
          )}
        </div>
      </div>

      <Separator className="bg-border/70" />

      {error ? (
        <div className="rounded-2xl border border-border/80 bg-secondary/60 p-4 text-sm text-muted-foreground space-y-3">
          <p>{error}</p>
          <Button
            variant="outline"
            size="lg"
            className="min-h-[44px] rounded-full px-4 text-xs font-semibold uppercase tracking-[0.3em]"
            onClick={() => {
              setError(null);
              setLoading(true);
              setRetryKey((k) => k + 1);
            }}
          >
            Tentar novamente
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {activeTracks.map((track) => (
            <TrackControl
              key={track.key}
              label={track.label}
              muted={muted[track.key]}
              soloed={soloed[track.key]}
              allowSolo={track.allowSolo}
              onToggleMute={() =>
                setMuted((prev) => {
                  const nextValue = !prev[track.key];
                  toast(
                    nextValue
                      ? `${track.label} silenciado`
                      : `${track.label} sem silêncio`
                  );
                  return {
                    ...prev,
                    [track.key]: nextValue,
                  };
                })
              }
              onToggleSolo={() =>
                setSoloed((prev) => {
                  const nextValue = !prev[track.key];
                  toast(
                    nextValue
                      ? `${track.label} em solo`
                      : `${track.label} saiu do solo`
                  );
                  return {
                    ...prev,
                    [track.key]: nextValue,
                  };
                })
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
