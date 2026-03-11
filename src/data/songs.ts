import type { Song } from "@/types/song";

export const songs: Song[] = [
  {
    title: "Usa-me",
    composer: "A definir",
    slug: "usa-me",
    sheetMusic: {
      full: "/scores/usa-me-full.pdf",
      soprano: "/scores/usa-me-full.pdf",
      alto: "/scores/usa-me-full.pdf",
      tenor: "/scores/usa-me-full.pdf",
      bass: "/scores/usa-me-full.pdf",
    },
    audioTracks: {
      soprano: "https://www.youtube.com/watch?v=bhXwYjxLzK8",
      alto: "https://www.youtube.com/watch?v=Vn7_S0xQJ34",
      tenor: "https://youtu.be/Bf-YCcH9r64",
      bass: "https://youtu.be/fNj2wJAyBdc",
      piano: "",
    },
  },
];
