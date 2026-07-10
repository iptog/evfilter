import { topicSummary } from './topics.ts';

const quote = String.fromCharCode(34);

export interface FilterRow {
  fromBlock: string;
  toBlock: string;
  topics: string[][];
}

export function csvCell(value: string): string {
  if (value.includes(',') || value.includes('\n') || value.includes(quote)) {
    return quote + value.replaceAll(quote, quote + quote) + quote;
  }
  return value;
}

export function filtersToCsv(filters: FilterRow[]): string {
  const lines = ['from_block,to_block,topic_count,topics'];
  for (const filter of filters) {
    const count = filter.topics.reduce((sum, group) => sum + group.length, 0);
    lines.push(
      [
        filter.fromBlock,
        filter.toBlock,
        String(count),
        topicSummary(filter.topics),
      ].map(csvCell).join(','),
    );
  }
  return `${lines.join('\n')}\n`;
}
