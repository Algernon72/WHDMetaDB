# WHDMetaDB

Open WHDLoad metadata for LightTreeFM and other Amiga launchers. Generated from [Wikidata](https://www.wikidata.org/wiki/Property:P12225) under [CC0](LICENSE). No game files are included.

[Binary download](https://raw.githubusercontent.com/Algernon72/WHDMetaDB/main/database/WHDMetadata.dat) · [CSV](database/WHDMetadata.csv) · [Version and coverage](https://raw.githubusercontent.com/Algernon72/WHDMetaDB/main/database/version.txt)

## Matching and coverage

Match the exact case-sensitive WHDLoad database ID (P12225). Slave filenames may differ. English genre labels (P136) describe the game across platforms. Multiple values are sorted alphabetically. Dates (P577, earliest year) and publishers (P123) require an explicit Amiga qualifier (P400 = Q100047), so coverage is limited. Missing fields mean unknown. Prefer local information where available.

## Updates

GitHub Actions checks every Sunday at 04:27 UTC, on generator or correction changes and on manual dispatch. The update stops if a coverage count falls by more than 5%. Run `node tools/generate.mjs` from the repository root with Node 24 to regenerate locally. No dependencies or API keys are required.

For CC0 corrections edit [corrections.csv](overrides/corrections.csv). Use one line per ID, pipes between multiple labels and double quotes around fields containing commas. Empty fields preserve existing values and a single hyphen clears a field. Include a source in the pull request. Only submit data you can release under CC0.

## Binary format 1

All 16-bit integers are unsigned big-endian. Strings are null-terminated UTF-8. There is no padding. Read unaligned words byte by byte on 68000.

1. Four ASCII bytes WHD1, then three 16-bit counts for records, genres and publishers.
2. Genre strings followed by publisher strings. Both dictionaries use zero-based indices.
3. Each record contains ID string, 16-bit year (0 unknown), one-byte genre count, one byte per genre index, one-byte publisher count and a 16-bit index per publisher.

The JSON file version.txt gives the UTC time of the last data change, byte length and SHA-256 of the binary. Verify size and digest before replacing the local copy. Keep the previous file if validation fails and retry later.

