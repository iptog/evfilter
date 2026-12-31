import assert from 'node:assert/strict';
import test from 'node:test';
import { csvCell, filtersToCsv } from '../src/csv.ts';

const quote = String.fromCharCode(34);

test('csvCell quotes commas and quotes', () => {
  assert.equal(csvCell('0xdd,0xaa'), quote + '0xdd,0xaa' + quote);
  assert.equal(csvCell('a' + quote + 'b'), quote + 'a' + quote + quote + 'b' + quote);
});

test('filtersToCsv keeps the header stable', () => {
  const csv = filtersToCsv([
    { fromBlock: '0x1', toBlock: '0x2', topics: [] },
  ]);
  assert.equal(csv, 'from_block,to_block,topic_count,topics\n0x1,0x2,0,none\n');
});
