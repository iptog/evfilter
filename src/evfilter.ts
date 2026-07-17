#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import { filtersToCsv } from './csv.ts';
import { parseTopicArgs } from './topics.ts';

export interface BlockRange {
  from: number;
  to: number;
}

export interface LogFilter {
  fromBlock: string;
  toBlock: string;
  topics: string[][];
}

export interface CliOptions {
  range: string;
  topics: string[];
  window: number;
  csv: boolean;
  help: boolean;
}

export function parseBlockNumber(raw: string): number {
  const value = raw.trim().toLowerCase();
  if (!/^(?:0x[0-9a-f]+|\d+)$/.test(value)) {
    throw new Error(`invalid block number: ${raw}`);
  }
  const parsed = value.startsWith('0x')
    ? Number.parseInt(value.slice(2), 16)
    : Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    throw new Error(`block out of range: ${raw}`);
  }
  return parsed;
}

export function parseRange(spec: string): BlockRange {
  const parts = spec.trim().split('-');
  if (parts.length === 1) {
    const block = parseBlockNumber(parts[0]);
    return { from: block, to: block };
  }
  if (parts.length !== 2) {
    throw new Error(`range must be START-END: ${spec}`);
  }
  const from = parseBlockNumber(parts[0]);
  const to = parseBlockNumber(parts[1]);
  if (from > to) {
    throw new Error(`range start is after end: ${spec}`);
  }
  return { from, to };
}

export function toHexBlock(value: number): string {
  return `0x${value.toString(16)}`;
}

export function splitRange(range: BlockRange, window: number): BlockRange[] {
  if (window <= 0) {
    return [range];
  }
  const chunks: BlockRange[] = [];
  for (let start = range.from; start <= range.to; start += window) {
    chunks.push({ from: start, to: Math.min(start + window - 1, range.to) });
  }
  return chunks;
}

export function buildFilters(
  range: BlockRange,
  topics: string[][],
  window: number,
): LogFilter[] {
  return splitRange(range, window).map((chunk) => ({
    fromBlock: toHexBlock(chunk.from),
    toBlock: toHexBlock(chunk.to),
    topics,
  }));
}

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    range: '',
    topics: [],
    window: 0,
    csv: false,
    help: false,
  };
  const positional: string[] = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--csv') {
      options.csv = true;
    } else if (arg === '--topic') {
      const value = argv[index + 1];
      if (!value) {
        throw new Error('--topic needs a value');
      }
      options.topics.push(value);
      index += 1;
    } else if (arg === '--window') {
      const value = argv[index + 1];
      if (!value) {
        throw new Error('--window needs a value');
      }
      const window = parseBlockNumber(value);
      if (window === 0) {
        throw new Error('--window must be positive');
      }
      options.window = window;
      index += 1;
    } else if (arg.startsWith('-')) {
      throw new Error(`unknown flag: ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (options.help) {
    return options;
  }
  if (positional.length !== 1) {
    throw new Error('expected one block range');
  }
  options.range = positional[0];
  return options;
}

export function helpText(): string {
  return `Usage: evfilter START-END [options]

Build eth_getLogs filters from a block window.

Options:
  --topic HEX       topic0 alternative; repeat or comma-separate
  --window N        split the range into N-block filters
  --csv             emit CSV instead of JSON
  -h, --help        show this help

Examples:
  evfilter 18000000-18001000 --topic 0xdd
  evfilter 0x112a880-0x112ac68 --window 100 --csv
`;
}

export function run(argv: string[]): number {
  try {
    const options = parseArgs(argv);
    if (options.help) {
      process.stdout.write(helpText());
      return 0;
    }
    const range = parseRange(options.range);
    const topics = parseTopicArgs(options.topics);
    const filters = buildFilters(range, topics, options.window);
    const output = options.csv
      ? filtersToCsv(filters)
      : `${JSON.stringify(filters, null, 2)}\n`;
    process.stdout.write(output);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`evfilter: ${message}\n`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = run(process.argv.slice(2));
}
