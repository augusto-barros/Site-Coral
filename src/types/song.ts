export type VoicePart = "full" | "soprano" | "alto" | "tenor" | "bass";
export type TrackKey = "soprano" | "alto" | "tenor" | "bass" | "piano";

export type Song = {
  title: string;
  composer: string;
  slug: string;
  sheetMusic: Record<VoicePart, string>;
  audioTracks: Partial<Record<TrackKey, string>>;
};
