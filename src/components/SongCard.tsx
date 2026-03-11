import Link from "next/link";
import type { Song } from "@/types/song";
import { Card, CardContent } from "@/components/ui/card";

type SongCardProps = {
  song: Song;
};

export function SongCard({ song }: SongCardProps) {
  return (
    <Link
      href={`/songs/${song.slug}`}
      aria-label={`Abrir ${song.title}`}
      className="block"
    >
      <Card className="paper-shadow border-border/80 bg-card/90 transition-shadow hover:shadow-lg">
        <CardContent className="flex items-center gap-4 px-4 py-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-secondary/60 text-xs font-semibold text-foreground">
            Nota
          </div>
          <div className="flex-1">
            <p className="font-display text-lg font-semibold tracking-wide">
              {song.title}
            </p>
            <p className="text-sm text-muted-foreground">{song.composer}</p>
          </div>
          <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Ver
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
