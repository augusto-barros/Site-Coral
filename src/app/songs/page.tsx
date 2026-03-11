import { SongList } from "@/components/SongList";
import { songs } from "@/data/songs";

export default function SongsPage() {
  return (
    <main className="min-h-screen px-5 pb-16 pt-10 sm:px-8">
      <div className="mx-auto max-w-2xl space-y-8">
        <header className="space-y-3 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
            Coro Adventista
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-wide">
            Biblioteca de Ensaios
          </h1>
          <p className="text-base text-muted-foreground">
            Estude sua voz com clareza reverente. Toque em um hino para abrir a
            partitura e os guias vocais.
          </p>
        </header>
        <SongList songs={songs} />
      </div>
    </main>
  );
}
