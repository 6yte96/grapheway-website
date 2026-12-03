import localFont from "next/font/local";

export const instrumentSans = localFont({
  src: [
    {
      path: "./fonts/instrument-sans-latin.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/instrument-sans-latin.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/instrument-sans-latin.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-landing",
  display: "swap",
  declarations: [{ prop: "font-family", value: "'Instrument Sans'" }],
});

export const instrumentSerif = localFont({
  src: [
    {
      path: "./fonts/instrument-serif-latin.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/instrument-serif-italic-latin.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  declarations: [{ prop: "font-family", value: "'Instrument Serif'" }],
});

export const jetBrainsMono = localFont({
  src: [
    {
      path: "./fonts/jetbrains-mono-latin.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/jetbrains-mono-latin.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-code",
  display: "swap",
  declarations: [{ prop: "font-family", value: "'JetBrains Mono'" }],
});

export const landingFontVars = `${instrumentSans.variable} ${instrumentSerif.variable} ${jetBrainsMono.variable}`;
