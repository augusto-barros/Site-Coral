"use client";

import { useState, useEffect } from "react";
import type { VoicePart } from "@/types/song";

type SheetMusicViewerProps = {
  sheetMusic: Record<VoicePart, string>;
};

export function SheetMusicViewer({ sheetMusic }: SheetMusicViewerProps) {
  const pdfUrl = sheetMusic.full;
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (!fullscreen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [fullscreen]);

  return (
    <>
      <section className="rounded-2xl border border-border/80 bg-card/95 p-4 paper-shadow">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold tracking-wide">
            Partitura
          </h2>
          <button
            type="button"
            onClick={() => setFullscreen(true)}
            className="text-xs uppercase tracking-[0.25em] text-muted-foreground transition-colors hover:text-foreground"
          >
            Visualizar
          </button>
        </div>
        <div className="rounded-xl border border-border bg-background/70 p-2">
          <object
            data={pdfUrl}
            type="application/pdf"
            className="h-[70vh] w-full rounded-lg bg-muted/30"
            aria-label="Partitura"
          >
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
              <p className="text-sm text-muted-foreground">
                Visualização de PDF indisponível. Use o link abaixo.
              </p>
              <a
                href={pdfUrl}
                className="text-sm font-semibold text-primary underline"
              >
                Abrir PDF
              </a>
            </div>
          </object>
        </div>
      </section>

      {fullscreen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-background"
          role="dialog"
          aria-modal="true"
          aria-label="Partitura em tela cheia"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-border/80 bg-card/95 px-4 py-3">
            <h2 className="font-display text-lg font-semibold tracking-wide">
              Partitura
            </h2>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] transition-colors hover:bg-muted"
            >
              Fechar
            </button>
          </div>
          <div className="min-h-0 flex-1 p-2">
            <object
              data={pdfUrl}
              type="application/pdf"
              className="h-full w-full rounded-lg bg-muted/30"
              aria-label="Partitura"
            >
              <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                <p className="text-sm text-muted-foreground">
                  Visualização de PDF indisponível. Use o link abaixo.
                </p>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-primary underline"
                >
                  Abrir PDF
                </a>
              </div>
            </object>
          </div>
        </div>
      )}
    </>
  );
}
