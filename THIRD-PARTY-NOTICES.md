# Third-Party Notices - Manav A.I.

This project bundles skills and resources created by other people, synced from the central
[Manav Design Rule Book](https://github.com/Manav9495/MP-Design-Rull-Book). Each keeps its own
license and attribution; nothing here relicenses third-party work under Manav Portfolio terms.

Audited: 2026-12-21 · 7 skill copies under `skills/`: 2 third-party (`gravitas` MIT, `unslop` CC BY 4.0), 2 React Bits-derived ports (`prism`, `light-tunnel`), and 3 Manav Tyagi originals (`theme-switching`, `loading-animations`, `project-licensing`, CC BY-NC 4.0).
The upstream license texts are bundled inside each skill directory where the upstream provides one.

Copyright © 2026 Manav Tyagi · https://manavportfolio.in · contact@manavportfolio.in

## Skills from upstream creators

| Skill | Creator | Source | License | License text |
|---|---|---|---|---|
| `skills/gravitas/` | GRAVITAS Contributors | https://github.com/udaysharmadev/Gravitas | MIT | `skills/gravitas/LICENSE` |
| `skills/unslop/` | Damir Sokolovsky (heyDamir) | https://github.com/heydamir/unslop | CC BY 4.0 | `skills/unslop/LICENSE` |

## Manav Tyagi original skills

`skills/theme-switching/`, `skills/loading-animations/` and `skills/project-licensing/` are
original skills by Manav Tyagi, synced from the central Rule Book. They are licensed
**CC BY-NC 4.0** - attribution "Manav Tyagi - MP-Design-Rull-Book - https://manavportfolio.in",
noncommercial use only. The full text is in [`LICENSES/CC-BY-NC-4.0.txt`](LICENSES/CC-BY-NC-4.0.txt).

## React Bits-derived skills

`skills/prism/` and `skills/light-tunnel/` are ports of React Bits components by David Haz
([React Bits](https://github.com/DavidHDev/react-bits)), licensed **MIT + Commons Clause License Condition v1.0**.
The license text is bundled at `skills/prism/LICENSE.md` and `skills/light-tunnel/LICENSE.md`.
The original copyright and permission notice must be retained.
An integration copy of the Prism renderer is vendored at `Frontend/vendor/prism.js` and of LightTunnel at `Frontend/vendor/light-tunnel.js`, under the same licenses and attribution.

## Prism.js syntax highlighter

`Frontend/vendor/prismjs/` is [Prism.js](https://prismjs.com) 1.30.0 by Lea Verou and contributors, licensed **MIT**. It is unrelated to the React Bits Prism backdrop above. Its copyright and permission notice is preserved at `Frontend/vendor/prismjs/LICENSE`.

## Needs manual ownership verification

1. `skills/prism/`, `skills/light-tunnel/` - React Bits-derived; confirm how much is Manav's wrapper versus upstream code before relicensing.
2. `Frontend/assets/bot-icon.png` - creator/source/license not documented. Status: `LICENSE-REVIEW-REQUIRED` until confirmed as original work or its upstream license is recorded.

## Fonts and CDN libraries

| Resource | Used by | License |
|---|---|---|
| Outfit, Inter (self-hosted latin subsets) | `Frontend/assets/fonts/` | SIL OFL 1.1 (`LICENSES/OFL-1.1-INTER.txt`, `LICENSES/OFL-1.1-OUTFIT.txt`) |
| Plus Jakarta Sans, JetBrains Mono (Google Fonts) | Portfolio / case-study pages | SIL OFL 1.1 |
| Bootstrap 5.3.3, Bootstrap Icons 1.10.5 | Case-study pages | MIT |
| Font Awesome Free 6.5.0 | Case-study pages | Icons CC BY 4.0 · Fonts SIL OFL 1.1 · Code MIT |
| GSAP 3.12.2 + ScrollTrigger | Case-study pages | GreenSock Standard "No Charge" License |
| React 18 UMD + ReactDOM 18 UMD | Case-study pages | MIT |
| Animate.css 4.1.1 | Case-study pages | MIT |

The app fonts (Outfit, Inter) are bundled under `Frontend/assets/fonts/` with
their OFL license texts; the portfolio/case-study fonts are requested from
Google Fonts at runtime and are not bundled. The full index is in
[`THIRD-PARTY-LICENSES.md`](THIRD-PARTY-LICENSES.md).

## npm dependencies (backend)

`backend/package.json` declares four runtime dependencies. They are installed
locally under `backend/node_modules/` (gitignored, not committed) and keep their
own licenses. `backend/package-lock.json` is committed to pin the audited tree.

| Package | Version installed | License |
|---|---|---|
| `body-parser` | 1.20.9 | MIT |
| `cors` | 2.8.6 | MIT |
| `dotenv` | 18.0.9 | BSD-2-Clause |
| `express` | 4.22.3 | MIT |

Re-check with `npm ls` before redistribution; transitive dependencies carry
their own licenses.

## Manav Portfolio original work

The remaining original **code** is licensed under this project's root
[`LICENSE`](LICENSE) (PolyForm Noncommercial 1.0.0). **UI/UX screens, flows and
creative assets** are under the ManavPortfolio Proprietary License, and
**documentation and prompts** under CC BY-NC 4.0 - see [`LICENSES.md`](LICENSES.md).

Copyright © 2026 Manav Tyagi · https://manavportfolio.in · contact@manavportfolio.in
