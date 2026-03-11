"use client";

import { Toggle } from "@/components/ui/toggle";

type TrackControlProps = {
  label: string;
  muted: boolean;
  soloed: boolean;
  allowSolo?: boolean;
  onToggleMute: () => void;
  onToggleSolo?: () => void;
};

export function TrackControl({
  label,
  muted,
  soloed,
  allowSolo = true,
  onToggleMute,
  onToggleSolo,
}: TrackControlProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-background/80 px-4 py-3">
      <div className="min-w-0">
        <p className="font-display text-base font-semibold tracking-wide">
          {label}
        </p>
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
          Faixa
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Toggle
          pressed={muted}
          onPressedChange={onToggleMute}
          size="lg"
          className="min-h-[44px] rounded-full px-4 text-xs font-semibold uppercase tracking-[0.25em] data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
        >
          Silenciar
        </Toggle>
        {allowSolo && onToggleSolo ? (
          <Toggle
            pressed={soloed}
            onPressedChange={onToggleSolo}
            size="lg"
            className="min-h-[44px] rounded-full px-4 text-xs font-semibold uppercase tracking-[0.25em] data-[state=on]:bg-accent data-[state=on]:text-accent-foreground"
          >
            Solo
          </Toggle>
        ) : null}
      </div>
    </div>
  );
}
