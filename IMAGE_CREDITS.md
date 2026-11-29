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

`public/brand/partner-hero-bg-{480,768,1024}.{avif,webp}` and `partner-network.webp` provide the 16:9 (`480×270`, `768×432`, `1024×576`) decorative background for the Home and Partner hero sections.

`public/brand/services-hero-bg-{640,1024,1376}.{avif,webp}` provide an original navy-and-brass CAD wireframe illustration (`640×360`, `1024×576`, `1376×768`) used as the decorative background for the Services hero section.

`public/brand/about-hero-bg-{ltr,rtl}-{640,1024}.{avif,webp}` and `about-hero-bg-mobile-{ltr,rtl}-460.{avif,webp}` (`640×280`, `1024×448`, mobile `460×576`) — owner-supplied wireframe illustration (`scripts/visual-sources/supplied/2.jpeg`, factory with chimney), generated via **Canva AI Pro** (licence: Canva Pro Content License, owner-confirmed 2026-11-29). Palette-remapped to `#0B1930` / `#5C6A80` and exported with `python3 scripts/prepare-supplied-heroes.py`.

`public/brand/contact-hero-bg-{ltr,rtl}-{640,1024}.{avif,webp}` and `contact-hero-bg-mobile-{ltr,rtl}-460.{avif,webp}` (`640×280`, `1024×448`, mobile `460×576`) — owner-supplied wireframe illustration (`scripts/visual-sources/supplied/1.jpeg`, pylons and cables), generated via **Canva AI Pro** (licence: Canva Pro Content License, owner-confirmed 2026-11-29). Palette-remapped and exported with `python3 scripts/prepare-supplied-heroes.py`.

`public/brand/projects-hero-bg-{640,1024}.{avif,webp}` and `projects-hero-bg-mobile-460.{avif,webp}` (`640×280`, `1024×448`, mobile `460×576`) — owner-supplied wireframe illustration (`scripts/visual-sources/supplied/3.jpeg`, industrial plant layout), generated via **Canva AI Pro** (licence: Canva Pro Content License, owner-confirmed 2026-11-29). Palette-remapped and exported with `python3 scripts/prepare-supplied-heroes.py`.

`public/brand/og-{en,ar,ru}.png` (`1200×630` PNG) are localized Open Graph and Twitter (`summary_large_image`) cards rendered with self-hosted brand fonts, `public/brand/logo-mark.svg`, and the cleaned pump-hall blueprint (`scripts/visual-sources/assets/blueprint-pump-hall.png`). Reproduce with `node scripts/generate-og-images.mjs`.

## Engineering capability & archived visual assets

`public/images/engineering/{district-heating-pipes,boiler-plant-room,plate-heat-exchangers,buried-storage-tanks}-{480,800}.{avif,webp}` illustrate engineering systems and capabilities in the Services section (not the Russian case studies above).

`public/images/engineering/services-environmental-studies-{480,800}.{avif,webp}` (`480×270`, `800×450`) — owner-supplied environmental monitoring station illustration (`scripts/visual-sources/supplied/services-environmental-studies.jpg`), exported 2026-11-29 with `python3 scripts/prepare-partner-visuals.py`. Replaces the earlier vector placeholder and `mep-ducting` on the fifth Services card.

`dubai-mep-skyline-{480,768,1200}.{avif,webp}`, `mep-ducting-{480,800}.{avif,webp}`, and `blueprint-pump-hall-{480,800}.{avif,webp}` remain retained in the repository unreferenced by public pages. Reproduce responsive exports with `python3 scripts/prepare-partner-visuals.py`.

Mobbin is used for pattern references only. No Mobbin image is redistributed.
