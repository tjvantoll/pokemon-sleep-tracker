# Pokémon Sleep Tracker

A personal tracker with three views:

- **Dex:** mark Pokémon and forms you've obtained.
- **SleepDex:** record individual sleep styles, including Ditto transformations and special/event forms.
- **MissingDex:** compare missing styles by area and sleep type, and explore encounters by required rank or power. Discoveries are shared across every area.

## Development

Use Node.js 20.9 or later and pnpm 12.4.2 (pinned in `package.json`). Then:

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. For an alternative production build, run `pnpm build --webpack`. Other checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build`.

## Data

`app/data/catalog.json` is the normalized 2026-12-14 snapshot based on BANANATANKS' [Sleep Style Dex Plus+ v4.3.0 (early access)](https://docs.google.com/spreadsheets/d/1ovb4nHWebqPWDVDmG8OPh513f8DFu7KYI7LXDB3mTvc/edit). The `SleepDex` tab supplies the style checklist, and the `DexLookUp` area tables supply encounter requirements. The original snapshot included 249 Pokémon/forms, 965 individual style entries and 2,880 unique area encounters. On 2026-12-22, the catalog was supplemented with [Snom](https://www.serebii.net/pokemonsleep/pokemon/snom.shtml), [Frosmoth](https://www.serebii.net/pokemonsleep/pokemon/frosmoth.shtml) and [Holiday Riolu](https://www.serebii.net/pokemonsleep/pokemon/riolu.shtml). It now contains 252 Pokémon/forms, 975 individual checklist entries, and 2,902 area encounters. The game reports 973 sleep styles; the two-entry discrepancy is still being investigated. Mewtwo's two event styles are correctly labeled as 5-star styles, and Latias/Latios's shared Empathy Sleep is linked in progress tracking. Exact drowsy power values for Snom and Frosmoth have not yet been verified, so their ranks are shown with unknown power. Event-only or otherwise unlisted styles can be tracked but are not assigned to an island without an encounter record. Duplicate encounters are removed; a conflicting Amber Canyon Larvitar 4-star rank is provisionally recorded at Great 1 rather than Basic 1. The source is an early-access community spreadsheet and not independently verified against the game. Update and verify the data as game releases change.

The original `app/data/pokemon.json` and `public/icons` remain for legacy IDs and images. New portraits use Serebii's Pokémon Sleep icon URLs (the same source as the original images). To save the missing portraits locally, including alternate forms, run:

```sh
pnpm images:download
```

The script keeps existing files and Pokémon IDs, verifies PNG responses, and reports any failures. A text placeholder is shown if an image is unavailable. The download requires network access. Rank ball sprites are sourced from [PokéAPI/sprites](https://github.com/PokeAPI/sprites/tree/master/sprites/items) and stored locally in `public/rank-icons`.

Progress lives in browser localStorage (`pokemon-sleep-tracker:progress:v1`), and reads legacy `pokemon-<id>-states` entries when no new-format progress exists. No login, server storage or cross-device sync is required or provided.
