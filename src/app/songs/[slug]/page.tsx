import Link from "next/link";
import { notFound } from "next/navigation";
import { AudioMixer } from "@/components/AudioMixer";
import { SheetMusicViewer } from "@/components/SheetMusicViewer";
import { songs } from "@/data/songs";

type SongDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function SongDetailPage({ params }: SongDetailPageProps) {
  const { slug } = await params;
  const song = songs.find((item) => item.slug === slug);
  if (!song) {
    notFound();
  }

  return (
    <main className="min-h-screen px-5 pb-16 pt-8 sm:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="space-y-4 rounded-2xl border border-border/80 bg-card/90 p-5 paper-shadow">
          <Link
            href="/songs"
            className="inline-flex h-9 items-center justify-center rounded-full border border-border bg-background px-4 text-xs font-semibold uppercase tracking-[0.35em] transition-colors hover:bg-muted hover:text-foreground"
          >
            Voltar
          </Link>
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
              Estudo de Hinos
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-wide">
              {song.title}
            </h1>
            <p className="text-base text-muted-foreground">{song.composer}</p>
          </div>
        </header>

        <SheetMusicViewer sheetMusic={song.sheetMusic} />

        <AudioMixer tracks={song.audioTracks} />
      </div>
    </main>
  );
}
