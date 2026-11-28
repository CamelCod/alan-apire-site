# Visual sources

- `vectors/*.svg`: pure-vector editorial illustrations (`#0B1930` navy, white linework, `#B08D57` brass accent, zero `<text>`, zero embedded rasters).
- Regenerate all SVGs, PNG previews, and responsive WebP/AVIF exports:

```bash
node scripts/generate-hero-vectors.mjs && python3 scripts/prepare-partner-visuals.py
```
