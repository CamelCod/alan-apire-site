# Image credits and handling

## Owner-supplied project-card images

The owner supplied the image files with `projects-website-en_1795729747327.md`.
That brief is byte-identical to the earlier `projects-website-en_1795729700311.md`.
Follow its mapping exactly. **These are illustrative images, not authenticated project photos.**
No photographer or upstream source licence was provided; no attribution is invented.
Confirm publication rights before launch.

| Supplied file | Repository destination | Use |
|---|---|---|
| `project-pump-room-400_1795729747328.webp` | `public/images/projects/project-pump-room-400.webp` | Pumping-station design case |
| `project-power-plant-400_1795729747327.webp` | `public/images/projects/project-power-plant-400.webp` | Water-supply design case, as explicitly mapped in the brief |
| `project-process-plant-400_1795729747327.webp` | `public/images/projects/project-process-plant-400.webp` | Hidden process-modernisation draft |
| `project-clarifier-400_1795729747327.webp` | `public/images/projects/project-clarifier-400.webp` | Hidden wastewater draft |

All four are 400 × 225 px. Cards and detail pages cap display width at 400 px; do not upscale
them into a full-width hero. The scene and aspect ratio were not altered. No generated
replacement or invented detail is used. They are captioned “Illustrative image”
(Arabic: “صورة توضيحية”; Russian: “Иллюстративное изображение”).
Only an authenticated image of the actual project may be captioned “Project photo”.

English alt text follows the supplied visual descriptions. Arabic/Russian alt text is
localized in case frontmatter and needs native review. No customer or location names are
added to filenames, alt text or image captions.

## Hero background and localized Open Graph cards

`public/brand/partner-hero-bg-{480,768,1024}.{avif,webp}` and `partner-network.webp` provide the
16:9 (`480×270`, `768×432`, `1024×576`) translucent decorative background for the Home and Partner hero sections.

`public/brand/og-{en,ar,ru}.png` (`1200×630` PNG) are localized Open Graph and Twitter (`summary_large_image`) cards rendered with self-hosted brand fonts, `public/brand/logo-mark.svg`, and the cleaned pump-hall blueprint (`scripts/visual-sources/assets/blueprint-pump-hall.png`). Reproduce with `node scripts/generate-og-images.mjs`.

## Engineering capability & Dubai coordination visuals

`public/images/engineering/{district-heating-pipes,boiler-plant-room,plate-heat-exchangers,buried-storage-tanks,mep-ducting}-{480,800}.{avif,webp}`, `dubai-mep-skyline-{480,768,1200}.{avif,webp}`, and `blueprint-pump-hall-{480,800}.{avif,webp}` are cleaned, cropped, and upscaled from owner-supplied engineering assets (`scripts/visual-sources/assets/`) for the Services/Capabilities, About, and Partner sections. These illustrate engineering systems and capabilities, not the Russian case studies above. Reproduce responsive exports with `python3 scripts/prepare-partner-visuals.py`.

Mobbin is used for pattern references only. No Mobbin image is redistributed.
