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
