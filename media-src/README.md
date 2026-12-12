# media-src/

Original media assets (full-resolution PNGs, source MP4s) used to generate the
derivative files the site actually serves. These are generation source
material only — nothing here is referenced by the site.

The derivatives the site loads (`.webp` images, `-web.mp4` videos, poster
frames) live in `public/assets/`.

When adding new media:
- Put the original/full-resolution file here (`media-src/`).
- Put the optimized derivative the site references (`.webp`, `-web.mp4`,
  poster, etc.) in `public/assets/`.

## fonts/

- `NotoSansTC-Regular.otf` (400) and `NotoSansTC-Bold.otf` (700): Noto Sans TC, SubsetOTF/TC.
- Source: https://github.com/notofonts/noto-cjk, release tag `Sans2.004`, raw files from
  `Sans/SubsetOTF/TC/`.
- License: SIL Open Font License 1.1, see `OFL.txt` (the same tag's `LICENSE` file).
- `npm run gen:fonts` subsets them into `src/fonts/generated/` (spec §4.2.1). Do not edit the generated files by hand.
