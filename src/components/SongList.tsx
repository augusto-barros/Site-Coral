import type { Song } from "@/types/song";
import { SongCard } from "@/components/SongCard";

type SongListProps = {
  songs: Song[];
};

export function SongList({ songs }: SongListProps) {
  return (
    <div className="space-y-4">
      {songs.map((song) => (
        <SongCard key={song.slug} song={song} />
      ))}
    </div>
  );
}
