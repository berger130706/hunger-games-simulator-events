# hunger-games-simulator-events

Reusable JSON custom-event templates, validation schema, and `?pack=` share-link generators for [Hunger Games Simulator](https://hungergamesimulator.org/) and its browser-based [Custom Mode editor](https://hungergamesimulator.org/custom).

## What's Inside

- `schema/custom-event.schema.json` — JSON Schema for authoring custom event packs compatible with `/custom`.
- `templates/starter-arena-pack.json` — 15 survival arena events balanced across all 5 phases (`bloodbath`, `day`, `night`, `feast`, `finale`).
- `templates/sci-fi-cyberpunk-pack.json` — 12 sci-fi grid events ready for themed runs.
- `templates/fantasy-rpg-guild-pack.json` — 15 tabletop fantasy & dungeon-crawl events for RPG/D&D groups.
- `templates/office-chaos-comedy-pack.json` — 15 lighthearted workplace & friend-group comedy events for streams and Discord nights.
- `templates/anime-tournament-arc-pack.json` — 15 shonen tournament-arc tropes, power-ups, and dramatic rivalries.
- `examples/engine-event-example.json` — Reference example of the internal engine `EventDef` format (`%0`/`%1` slots, attribute requirements, and outcome weights).
- `scripts/pack-url.mjs` & `scripts/pack-url.py` — Zero-dependency scripts that validate any template JSON and encode it into a direct `https://hungergamesimulator.org/custom?pack=...` import URL.

## Event Format & Token Syntax

Custom events written for `/custom` use readable placeholders that compile to positional engine tokens at runtime:

| Authoring Token | Compiled Engine Token | Meaning |
|---|---|---|
| `[Player1]` | `%0` | First tribute selected for the event |
| `[Player2]` | `%1` | Second tribute selected for the event |
| `[they]` | `%N0` | Subject pronoun for Player 1 (`he` / `she` / `they`) |
| `[their]` | `%G0` | Possessive pronoun for Player 1 (`his` / `her` / `their`) |
| `[them]` | `%A0` | Object pronoun for Player 1 (`him` / `her` / `them`) |

### Phases & Elimination Modes

- **Phases (`phase`)**: `bloodbath` (Day 1), `day`, `night`, `feast` (mid-game), `finale` (`<= 4` alive).
- **Fatality mode (`die`)**:
  - `"0"` — Non-fatal event
  - `"1"` — Player 1 dies (Player 2 receives kill credit if present)
  - `"2"` — Player 2 dies (Player 1 receives kill credit)
  - `"3"` — Both Player 1 and Player 2 die
- **Pack size limit**: Up to `50` custom events per browser list on [Custom Mode](https://hungergamesimulator.org/custom).

## How to Import a Template Pack

1. Validate all templates locally:

```bash
npm run validate
```

2. Generate an instant import URL (Node.js or Python):

```bash
node scripts/pack-url.mjs templates/starter-arena-pack.json
# or
python3 scripts/pack-url.py templates/starter-arena-pack.json
```

3. Open the printed `https://hungergamesimulator.org/custom?pack=...` URL in your browser. The editor decodes the Base64URL payload directly into your local event list—no account or server upload required—and lets you mix your custom events with the built-in pool or run them on your custom tribute roster.

Core play on [Hunger Games Simulator](https://hungergamesimulator.org/) is free with no signup; Creator Pass is an optional one-time upgrade for multi-slot pro event controls (`[Player3]`, `[Player4]`) and Story Director pacing.

## Disclaimer

Unofficial fan project. Not affiliated with Suzanne Collins, Scholastic, Lionsgate, BrantSteele, or any official franchise owner.

## License

MIT
