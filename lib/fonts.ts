import localFont from "next/font/local";

export const anek = localFont({
  src: "./anek-latin.woff2",
  weight: "100 800",
  display: "swap",
  variable: "--font-anek",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});
// Only the letters used on the station boards. Rebuild it if you add a station.
export const deva = localFont({
  src: "./anek-devanagari.woff2",
  weight: "700",
  display: "swap",
  variable: "--ff-deva",
  preload: false,
});
