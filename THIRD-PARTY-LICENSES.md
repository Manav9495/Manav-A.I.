# Third-Party Licenses - Manav A.I.

Index of every third-party resource used or bundled by this repository, with its
license and where the license text lives. Attribution details are in
[`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md). Nothing here is relicensed
under Manav Portfolio terms.

Copyright (c) 2026 Manav Tyagi · manavportfolio.in · contact@manavportfolio.in

## 1 · Bundled skills

| Resource | Creator | License | License text |
|---|---|---|---|
| `skills/prism/` | David Haz / [React Bits](https://github.com/DavidHDev/react-bits) (ported by Manav Tyagi) | MIT + Commons Clause License Condition v1.0 | [`skills/prism/LICENSE.md`](skills/prism/LICENSE.md) |
| `skills/light-tunnel/` | David Haz / [React Bits](https://github.com/DavidHDev/react-bits) (ported by Manav Tyagi) | MIT + Commons Clause License Condition v1.0 | [`skills/light-tunnel/LICENSE.md`](skills/light-tunnel/LICENSE.md) |
| `skills/gravitas/` | GRAVITAS Contributors | MIT | [`skills/gravitas/LICENSE`](skills/gravitas/LICENSE) |
| `skills/unslop/` | Damir Sokolovsky (heyDamir) | CC BY 4.0 | [`skills/unslop/LICENSE`](skills/unslop/LICENSE) |
| `Frontend/vendor/prism.js` | Integration copy of `skills/prism/references/prism.js` (David Haz / React Bits) | MIT + Commons Clause License Condition v1.0 | [`skills/prism/LICENSE.md`](skills/prism/LICENSE.md) |
| `Frontend/vendor/light-tunnel.js` | Integration copy of `skills/light-tunnel/references/light-tunnel.js` (David Haz / React Bits) | MIT + Commons Clause License Condition v1.0 | [`skills/light-tunnel/LICENSE.md`](skills/light-tunnel/LICENSE.md) |
| `Frontend/vendor/prismjs/` | [Prism.js](https://prismjs.com) 1.30.0 by Lea Verou and contributors (syntax highlighter; unrelated to the Prism backdrop above) | MIT | [`Frontend/vendor/prismjs/LICENSE`](Frontend/vendor/prismjs/LICENSE) |

The Manav Tyagi original skills (`theme-switching`, `loading-animations`,
`project-licensing`) are licensed CC BY-NC 4.0; see
[`LICENSES/CC-BY-NC-4.0.txt`](LICENSES/CC-BY-NC-4.0.txt).

Both skill copies are byte-identical to the canonical copies in the central
Rule Book. Their upstream copyright and permission notices are preserved.

## 2 · npm dependencies (backend)

Declared in [`backend/package.json`](backend/package.json) and installed locally
under `backend/node_modules/` (gitignored, not committed). Each package keeps its
own license text in its `node_modules/<package>/` folder.

| Package | Installed version | License |
|---|---|---|
| `body-parser` | 1.20.9 | MIT |
| `cors` | 2.8.6 | MIT |
| `dotenv` | 18.0.9 | BSD-2-Clause |
| `express` | 4.22.3 | MIT |

Transitive packages carry their own licenses. Re-check with `npm ls --all` and
`npm audit` before redistribution.

## 3 · Fonts and CDN libraries

| Resource | Used by | License |
|---|---|---|
| Outfit, Inter (self-hosted latin subsets) | `Frontend/assets/fonts/` | SIL Open Font License 1.1 (`LICENSES/OFL-1.1-INTER.txt`, `LICENSES/OFL-1.1-OUTFIT.txt`) |
| Plus Jakarta Sans, JetBrains Mono (Google Fonts) | Portfolio / case-study pages | SIL Open Font License 1.1 |
| Bootstrap 5.3.3 (CSS + JS bundle) | Case-study pages | MIT |
| Bootstrap Icons 1.10.5 | Case-study pages | MIT |
| Font Awesome Free 6.5.0 | Case-study pages | Icons CC BY 4.0 · Fonts SIL OFL 1.1 · Code MIT |
| GSAP 3.12.2 + ScrollTrigger | Case-study pages | GreenSock Standard "No Charge" License |
| React 18 UMD + ReactDOM 18 UMD | Case-study pages | MIT |
| Animate.css 4.1.1 | Case-study pages | MIT |

The app fonts (Outfit, Inter) are bundled under `Frontend/assets/fonts/` with
their OFL license texts; the portfolio/case-study fonts are requested from
Google Fonts at runtime. The CDN libraries are loaded from jsDelivr / cdnjs /
unpkg.

## 4 · External runtime

| Resource | Notes | License |
|---|---|---|
| [Ollama](https://ollama.com) | Not bundled; the user installs and runs it locally | MIT |
| Installed LLM weights | Downloaded by the user through Ollama | Each model's own license |

## 5 · Needs manual ownership verification

1. `Frontend/assets/bot-icon.png` - provenance not documented. Confirm it is
   original Manav Tyagi work or record its upstream source and license before
   redistribution. Status: `LICENSE-REVIEW-REQUIRED`.
2. `skills/prism/`, `skills/light-tunnel/` - React Bits-derived; confirm how much
   is Manav's wrapper versus upstream code before relicensing anything.
