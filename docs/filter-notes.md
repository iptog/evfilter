# Filter notes

`evfilter` treats block ranges as inclusive on both ends.

- `--window N` starts a new filter every N blocks.
- The final filter may be shorter than N.
- A single block range produces one filter.
- Topics are OR alternatives in topic0.

Example:

```sh
evfilter 100-109 --window 5 --topic 0xdd
```

This produces two filters: 100-104 and 105-109.
