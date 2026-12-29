# No Frills Skills brand assets

Use these files to link to No Frills Skills, feature it in a project, or write about it.

## Logos

All logos have transparent backgrounds. The previews follow your theme. Choose the `-dark` file for a dark background and the plain filename for a light one.

| Preview | Best for | Download |
| --- | --- | --- |
| <picture><source media="(prefers-color-scheme: dark)" srcset="brand/artwork/logo-dark.svg"><img src="brand/artwork/logo.svg" width="220" alt="No Frills Skills horizontal logo"></picture> | README headers, navigation bars, and footers | Dark background [SVG](brand/artwork/logo-dark.svg) · [PNG](brand/artwork/logo-dark.png)<br>Light background [SVG](brand/artwork/logo.svg) · [PNG](brand/artwork/logo.png) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="brand/artwork/stacked-dark.svg"><img src="brand/artwork/stacked.svg" width="160" alt="No Frills Skills stacked logo"></picture> | Cards and narrow spaces | Dark background [SVG](brand/artwork/stacked-dark.svg) · [PNG](brand/artwork/stacked-dark.png)<br>Light background [SVG](brand/artwork/stacked.svg) · [PNG](brand/artwork/stacked.png) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="brand/artwork/wordmark-dark.svg"><img src="brand/artwork/wordmark.svg" width="190" alt="No Frills Skills wordmark"></picture> | Places that already show the symbol | Dark background [SVG](brand/artwork/wordmark-dark.svg)<br>Light background [SVG](brand/artwork/wordmark.svg) |

## Icons

The app icon has its own ink blue background. The symbol is transparent. The favicon has a thicker letter and a larger dot, so it stays clear in a browser tab.

| Preview | Best for | Download |
| --- | --- | --- |
| <img src="brand/icons/icon.svg" alt="No Frills Skills app icon" width="72"> | Avatars, launchers, and square links | [SVG](brand/icons/icon.svg) · [PNG 1024 px](brand/icons/icon-1024.png) · [512 px](brand/icons/icon-512.png) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="brand/artwork/symbol-dark.svg"><img src="brand/artwork/symbol.svg" width="64" alt="No Frills Skills symbol"></picture> | Compact links and inline marks | Dark background [SVG](brand/artwork/symbol-dark.svg) · [PNG](brand/artwork/symbol-dark.png)<br>Light background [SVG](brand/artwork/symbol.svg) · [PNG](brand/artwork/symbol.png) |
| <img src="brand/favicon.svg" alt="No Frills Skills favicon" width="32"> | Browser tabs and bookmarks | [SVG](brand/favicon.svg) · [PNG 32 px](brand/icons/favicon-32.png) |

## Social preview

GitHub shows this 1280 × 640 image when someone shares a link to the repository. [Open PNG](brand/preview.png).

<img src="brand/preview.png" alt="No Frills Skills logo and app icon with the line Less to manage, more work done." width="640">

## Colors

| Name | Hex | Use |
| --- | --- | --- |
| Ink blue | `#1B2550` | Symbol and lettering on light backgrounds, and the app icon background |
| White | `#FFFFFF` | Symbol and lettering on dark backgrounds |
| Bright blue | `#1F8BFF` | The period |
| Paper | `#F8F6EF` | The background of the social preview |

## Usage guidelines

- Write **No Frills Skills** as three words with three capital letters. Use `no-frills-skills` for the repository and the command.
- Leave at least the width of the blue period clear around the artwork.
- Keep the proportions and colors intact. Don't stretch, rotate, recolor, or add effects to the artwork.
- Use a plain background with enough contrast. On dark surfaces, use the `-dark` files. Their strokes are a little thinner, because white looks heavier on dark.
- Keep the horizontal logo at least 140 px wide, the stacked logo and wordmark 110 px, and the symbol 16 px.
- Don't use the artwork as your own mark or suggest that No Frills Skills endorses or sponsors your project.

No Frills Skills uses the [MIT license](../LICENSE).

---

## Maintaining the brand artwork

The symbol is a plain "n" with a period: only what you need, and nothing after it. It shows no single skill, so it still fits when more skills follow. See [all eight ideas](brand/ideas.png) that were compared.

SimplySay is the sister product. Both use the same line thickness, lettering, dot, and preview layout. The letter, the place of the dot, and the colors differ, so nobody confuses them.

The SVG files are the masters. The lettering uses custom outlines and needs no installed font. After you change an SVG, make the PNG files again with the [export script](../tools/export-brand.py). Run it from the repository root on Windows, with Python 3.9+ and ImageMagick 7 with librsvg. Only the tagline in the social preview needs a font, Segoe UI, which is part of Windows.

```sh
py tools/export-brand.py
```

After you change [preview.png](brand/preview.png), upload that exact file under **Settings → General → Social preview** on GitHub.
