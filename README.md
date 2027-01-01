# WHDMetaDB

Open WHDLoad metadata for LightTreeFM and other Amiga launchers. Generated from editorial corrections and [Wikidata](https://www.wikidata.org/wiki/Property:P12225) under [CC0](LICENSE). No game files are included.

[Binary download](https://raw.githubusercontent.com/Algernon72/WHDMetaDB/main/database/WHDMetadata.dat) · [CSV](database/WHDMetadata.csv) · [Version and coverage](https://raw.githubusercontent.com/Algernon72/WHDMetaDB/main/database/version.txt)

## Matching and coverage

Match the exact case-sensitive WHDLoad identifier on Wikidata (P12225). Slave filenames may differ. English genre labels (P136) describe the game across platforms. Multiple values are sorted alphabetically. Dates (P577, earliest year) and publishers (P123) require an explicit Amiga qualifier (P400 = Q100047), so coverage is limited. Missing fields mean unknown. Prefer local information where available.

## Updates

GitHub Actions checks every Sunday at 04:27 UTC, on generator or correction changes and on manual dispatch. The update stops if a coverage count falls by more than 5%. Run `node tools/generate.mjs` from the repository root with Node 24 to regenerate locally. No dependencies or API keys are required.

## Persistent corrections

Edit only [overrides.csv](overrides.csv) for corrections. The weekly job reads it after Wikidata and writes only the generated database files. Run **node tools/test-overrides.mjs** before regenerating.

Use one row per ID without the .slave extension. Leave alias_of blank for a game. Empty metadata fields preserve upstream values, a hyphen clears a field and other values replace it. Separate labels with pipes and quote fields containing commas. Prefer the normalized categories below. Include a source or editorial rationale. A Wikidata link may identify the game without supplying the editorial category. Only contribute data you can release under CC0.

For a variant, set alias_of to the exact game ID and leave year, genres and publishers empty. Aliases inherit the corrected fields on every build and count as separate lookup records in both manifests. Duplicate edits, missing targets, chained aliases and collisions with new upstream IDs stop publication for review.

## Binary format 1

All 16-bit integers are unsigned big-endian. Strings are null-terminated UTF-8. There is no padding. Read unaligned words byte by byte on 68000.

1. Four ASCII bytes WHD1, then three 16-bit counts for records, genres and publishers.
2. Genre strings followed by publisher strings. Both dictionaries use zero-based indices.
3. Each record contains ID string, 16-bit year (0 unknown), one-byte genre count, one byte per genre index, one-byte publisher count and a 16-bit index per publisher.

The JSON file version.txt gives the UTC time of the last data change, byte length and SHA-256 of the binary. Verify size and digest before replacing the local copy. Keep the previous file if validation fails and retry later.


## Normalized categories (LightTreeFM 1.2462 and later)

[Version 2](database/v2) keeps the original labels for Game Info and adds a category index. The signature is WHD2. After the last record there is one unsigned big-endian 32-bit mask per genre dictionary entry, in dictionary order. Bits 0 to 17, least significant first, are Action, Adventure, Arcade, Beat 'em up, Fighting, Flight, FPS, Platform, Puzzle, Racing, RPG, Run and Gun, Shoot 'em up, Simulation, Sports, Strategy, Text Adventure and Other. Combine all labels with bitwise OR. Zero means Unclassified. Themes alone do not identify gameplay.

See [mapping](tools/categories.mjs) and [per-game categories](database/v2/categories.csv). The weekly job publishes both formats. Keep the original URLs for version 1 readers.

## Provenance of the rebuilt baseline (2027-01-01)

The baseline starts with 2,382 Wikidata P12225 records. We replaced the entire previous overrides table. The new 442 alias links use local LightTreeFM slave identifiers and title comparisons with Wikidata. The 232 editorial entries use title clues, descriptions or gameplay evidence as recorded per row. These are editorial judgments and can be revised. In particular, title clues alone do not verify gameplay.

The CC0 dedication covers our contributions and does not cover linked reviews or other third-party works.

For future edits, record the independent basis for each decision in the source field. For an ambiguous game, leave the genre unknown. Do not import category lists from external catalogues.
