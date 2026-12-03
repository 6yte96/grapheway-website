# Self-hosted landing fonts

These woff2 files are the latin subset served by the Google Fonts CSS API for
the exact families, weights and styles this site uses. They were fetched with
the same `User-Agent` the Next.js Google Fonts loader sends
(`Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36`)
so the bytes match the previous Google Fonts build output. They are loaded
through `next/font/local` from `src/lib/landing-fonts.ts`, which removes the
build-time network dependency on Google Fonts (P2 font-build flake).

| File | Family | Weight | Style | Upstream |
| --- | --- | --- | --- | --- |
| `instrument-sans-latin.woff2` | Instrument Sans | 400, 500, 600 | normal | https://fonts.gstatic.com/s/instrumentsans/v4/pxiTypc9vsFDm051Uf6KVwgkfoSxQ0GsQv8ToedPibnr0SZe1ZuWi3g.woff2 |
| `instrument-serif-latin.woff2` | Instrument Serif | 400 | normal | https://fonts.gstatic.com/s/instrumentserif/v5/jizBRFtNs2ka5fXjeivQ4LroWlx-6zUTjnTLgNs.woff2 |
| `instrument-serif-italic-latin.woff2` | Instrument Serif | 400 | italic | https://fonts.gstatic.com/s/instrumentserif/v5/jizHRFtNs2ka5fXjeivQ4LroWlx-6zAjjH7Motmp5g.woff2 |
| `jetbrains-mono-latin.woff2` | JetBrains Mono | 400, 500 | normal | https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPxDcwgknk-4.woff2 |

## Licenses

- **Instrument Sans** and **Instrument Serif** are by Rodrigo Fuenzalida and
  Jordan Egstad, licensed under the SIL Open Font License 1.1.
  <https://github.com/Instrument/instrument-fonts>
- **JetBrains Mono** is by JetBrains, licensed under the SIL Open Font License
  1.1. <https://github.com/JetBrains/JetBrainsMono>

The SIL Open Font License 1.1 permits bundling and self-hosting the fonts; the
license text is available at <https://scripts.sil.org/OFL>.
