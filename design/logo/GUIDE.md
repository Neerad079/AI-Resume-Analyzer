# Using the logo

Two piles of resumes, with yours crossing from one to the other. Together they make an H.

![The logo's versions, spacing, sizes, colours and backgrounds](guide.png)

## Which file

Everything is in `kit/`. The `svg` files are the masters. The `png` ones have no background.

| You need it for | Use |
|---|---|
| A header, document or slide | `hireiq-wide-on-light` |
| A square space or a sticker | `hireiq-stacked-on-light` |
| A dark background | The same name ending in `on-dark` |
| A yellow background, or printing in one colour | The same name ending in `black` |
| One colour on a dark background | The same name ending in `white` |
| Anything under 24 px | `hireiq-small-on-light` |
| A profile picture (GitHub, LinkedIn) | `icons/avatar-1024.png` |
| An app store or phone icon | `icons/app-icon-1024.png` |

## Colours

| | HEX | RGB | CMYK | Pantone |
|---|---|---|---|---|
| Ink | `#101315` | 16 19 21 | 0 0 0 100 | Black 6 C |
| Yellow, the sheet that's yours | `#ffea1a` | 255 234 26 | 0 8 90 0 | 102 C |
| Paper | `#ffffff` | 255 255 255 | 0 0 0 0 | |
| Desk, behind the paper | `#d9dddf` | 217 221 223 | 3 1 0 13 | Cool Gray 1 C |

CMYK and Pantone are the nearest matches, so check a printed sample first.

## Rules

- **Room:** keep the width of one sheet clear on every side.
- **Smallest size:** wide 20 px or 6 mm high, symbol 24 px or 7 mm, small 16 px.
- **Yellow is only ever the sheet.** It's too pale on white for words.
- **Lead with the light version.** Keep the dark one for dark backgrounds.
- **Don't type the name.** Its capital I has feet, because a plain one looks like a small L.

## In the app

| Where | File |
|---|---|
| Every page's header | `frontend/src/components/Logo.jsx` |
| Browser tab | `frontend/src/assets/logo/tab.ico`, with 16, 32 and 48 px drawn separately |
| Phone home screen | `frontend/public/apple-touch-icon.png`, `icon-192.png`, `icon-512.png` and `icon-maskable-512.png` |
| Shared link | `frontend/public/share.jpg` |

To change the tab icon, replace `tab.ico`. Each build gives it a new name, so browsers pick up the change by themselves.
