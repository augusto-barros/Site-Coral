"use client";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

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
  return (
    <div className="space-y-3 rounded-2xl border border-border/80 bg-card/90 p-4 paper-shadow">
      <div className="flex items-center justify-between gap-4">
        <Button
          onClick={onPlayPause}
          size="lg"
          className="min-h-[44px] rounded-full px-6 text-xs font-semibold uppercase tracking-[0.35em]"
        >
          {isPlaying ? "Pausar" : "Reproduzir"}
        </Button>
        <div className="text-sm text-muted-foreground">
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      </div>
      <Slider
        value={[currentTime]}
        min={0}
        max={duration || 1}
        step={0.1}
        onValueChange={(value) => onSeek(Array.isArray(value) ? (value[0] ?? 0) : value)}
      />
    </div>
  );
}
