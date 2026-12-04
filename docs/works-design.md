# Works — design and maintenance

The Works page is a living deck, not a dashboard. It helps a stranger discover the person through the things he makes. V3.1 (Quiet Living Deck) is the accepted baseline.

## Four principles

1. **Overview First.** Show the whole collection before asking for a commitment. Keep cards compact (five columns on desktop, two on phones); a single selected card reveals the details. Allow natural scrolling as the collection grows.
2. **Motion as Meaning.** Each illustration's movement expresses its work's idea. Static artwork must also stand alone; animation is finite, and reduced-motion preferences are respected.
3. **Object Continuity.** Picking up a card carries the same illustration into a quiet, centered detail card; returning restores its slot, context and focus. Preserve direct links and graceful non-animated navigation.
4. **Attention Budget.** Add works, not interface complexity. The compact 中 / EN control precedes the horizontally scrolling category strip. It switches existing localized copy in place, preserves the current category, and remembers explicit language choice; a shared ?lang= link takes precedence on arrival. Category filters serve navigation; don't reintroduce recency labels, random discovery, visible sound controls or background music without a demonstrated user need. Maintain stable editorial ordering, not a rolling “recently building” list.

## Add or update a work

- Edit `data/works.v1.json` (schema `works.v1`). Use a unique, stable `id`, existing category, title, year, type, curiosity-led `one_liner`, description, cover, tags, verified public links, and corresponding English/Chinese entries under `i18n.en` and `i18n.zh`. Use `order` for stable placement; `status: "hidden"` or `featured: false` excludes a work (legacy manifest field, not a recency flag).
- Prefer an original, self-contained SVG factory keyed by the work ID in `works/living-art.js`; use semantic CSS animation in `works/works.css`. Keep the original cover as fallback. The shared renderer in `works/living-card.js` already handles missing artwork and failed images.
- The personal card is defined separately in `works/works.js` and deliberately uses a photograph. The stable `deckLeadIds` list there pins the three opening works; do not update it as a weekly task. Keep existing IDs and published deep links intact.
- Do not add unavailable or private project links. Update copy to reflect what actually exists, not planned capabilities.

## Optional Living Back

The selected detail card may expose a second face through the `animatedBack` registry in `works/living-explanation.js`. The front tells, the back shows. Register a work ID and a localized figure factory only when a visual explanation exists. The original artwork and detail copy remain untouched. A click on the card or its keyboard-accessible flip button turns the card; links never flip it. The back replays on entry, is static with reduced motion, and resets when the card closes. Do not add empty backs or new routes.

## Maintenance boundary and acceptance

Keep Jekyll, the manifest, the shared renderer and the existing category/detail interactions. No new framework or generic card library is warranted until a real repeated need exists. Audio is original synthesized card foley, not music: new visitors are silent, existing opt-ins persist, and `?sound=on` / `?sound=off` explicitly changes that preference. Reduced motion is silent.

Preview from the repository root with `./dev` (Ruby 3.3; see the script). Open `http://localhost:4000/works/?lang=zh`, `?lang=en`, `?lang=zh#work=room-mind` and `?lang=zh#about`. Check artwork/fallback, category filtering, open/return, keyboard focus, mobile scrolling, direct links and reduced motion. Update count/ID-specific assertions in `tests/works_browser.py` when adding works. PR-only browser CI builds Jekyll and captures screenshots and WebM recordings in `works-preview`; recordings are silent and audio scheduling is tested separately. Review actual visual and listening quality before release.

Release via a reviewed PR to `master` after CI passes; verify GitHub Pages at https://willwang.one/works/. Do not change DNS or add a new hosting service for routine Works maintenance.

**Stop rule:** if a change neither improves understanding of a work nor fixes a demonstrated problem, leave the interface alone.
