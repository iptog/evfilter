# evfilter

Tiny `eth_getLogs` filter planner. Give it a block range and topic list, get JSON filters or CSV rows. No RPC calls.

## Quick start

```sh
git clone https://github.com/iptog/evfilter
cd evfilter
node --experimental-strip-types src/evfilter.ts 18000000-18001000 --topic 0xdd
```

Output:

```json
[
  {
    "fromBlock": "0x112a880",
    "toBlock": "0x112ac68",
    "topics": [
      [
        "0xdd"
      ]
    ]
  }
]
```

## Flags

| Flag | Value | Notes |
| --- | --- | --- |
| `--topic` | hex | Topic0 alternatives. Repeat it or use commas. Even-length hex, max 32 bytes. |
| `--window` | number | Split the block range into chunks of this size. Default: one filter. |
| `--csv` | none | Emit CSV instead of JSON. |
| `-h`, `--help` | none | Print usage. |

Block ranges accept decimal or hex: `18000000-18001000`, `0x112a880-0x112ac68`, or a single block.

## CSV export

```sh
node --experimental-strip-types src/evfilter.ts 18000000-18000009 --topic 0xdd,0xaa --window 5 --csv
```

```csv
from_block,to_block,topic_count,topics
0x112a880,0x112a884,2,0xdd|0xaa
0x112a885,0x112a889,2,0xdd|0xaa
```

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Filters written |
| `2` | Bad range, topic, flag, or window |

## Tests

```sh
npm test
```
