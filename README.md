# MoonDex – Checklists and Trackers for Pokémon Sleep

A companion app for Pokémon Sleep that helps you complete your Pokémon collection and Sleep Style Dex, and decide which research island to visit next.

**Try it at [pokemonsleeptracker.netlify.app](https://pokemonsleeptracker.netlify.app).**

## Features

- **Dex:** Track which Pokémon you've obtained, including regional, seasonal, and other special forms.
- **SleepDex:** Check off individual sleep styles as you discover them, including Ditto's transformations and special five-star styles.
- **MissingDex:** Compare the sleep styles you're missing across research islands, broken down by Dozing, Snoozing, and Slumbering. Select an island to see its missing styles, the Snorlax rank and drowsy power needed to encounter them.

See your overall collection and sleep style completion progress at a glance. Discoveries made on one island are automatically reflected across all other islands.

Your progress and collection filter preferences are saved in your browser. No account is required, and progress is not shared across devices.

Use **Export progress** to save a JSON backup, and **Import progress** to restore it or transfer your collection to a different browser or device.

## Run locally

```sh
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000).

## Credits

This project was inspired by BANANATANKS' [Sleep Style Dex Plus+](https://docs.google.com/spreadsheets/d/1ovb4nHWebqPWDVDmG8OPh513f8DFu7KYI7LXDB3mTvc).

Additional drowsy power data comes from the [RaenonX Pokémon Sleep Wiki](https://pks.raenonx.cc/en/sleepdex/lookup). Approximate or unsettled requirements are marked with ≈ in MissingDex.

This is an unofficial fan project. Encounter data may lag behind new game releases.
