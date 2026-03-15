"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { SkipBack, SkipForward } from "lucide-react";

type PlayerControlsProps = {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlayPause: () => void;
  onSeek: (value: number) => void;
};

function formatTime(seconds: number) {
  const safeSeconds = Number.isFinite(seconds) ? seconds : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remaining = Math.floor(safeSeconds % 60);
  const padded = remaining < 10 ? `0${remaining}` : `${remaining}`;
  return `${minutes}:${padded}`;
}

export function PlayerControls({
  isPlaying,
  currentTime,
  duration,
  onPlayPause,
  onSeek,
}: PlayerControlsProps) {
  const [localTime, setLocalTime] = useState<number | null>(null);
  const seekTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSeek = (value: number) => {
    setLocalTime(value);
    if (seekTimeoutRef.current) clearTimeout(seekTimeoutRef.current);
    seekTimeoutRef.current = setTimeout(() => {
      onSeek(value);
      setLocalTime(null);
    }, 100);
  };

  const displayTime = localTime ?? currentTime;

  return (
    <div className="space-y-3 rounded-2xl border border-border/80 bg-card/90 p-4 paper-shadow">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button
            onClick={() => onSeek(Math.max(0, currentTime - 10))}
            size="lg"
            variant="outline"
            className="min-h-[44px] rounded-full px-3"
            aria-label="Voltar 10 segundos"
          >
            <SkipBack className="h-4 w-4" />
          </Button>
          <Button
            onClick={onPlayPause}
            size="lg"
            className="min-h-[44px] rounded-full px-6 text-xs font-semibold uppercase tracking-[0.35em]"
          >
            {isPlaying ? "Pausar" : "Reproduzir"}
          </Button>
          <Button
            onClick={() => onSeek(Math.min(duration, currentTime + 10))}
            size="lg"
            variant="outline"
            className="min-h-[44px] rounded-full px-3"
            aria-label="Avançar 10 segundos"
          >
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>
        <div className="text-sm text-muted-foreground">
          {formatTime(displayTime)} / {formatTime(duration)}
        </div>
      </div>
      <Slider
        value={[displayTime]}
        min={0}
        max={duration || 1}
        step={0.1}
        onValueChange={(value) => handleSeek(Array.isArray(value) ? (value[0] ?? 0) : value)}
      />
    </div>
  );
}
