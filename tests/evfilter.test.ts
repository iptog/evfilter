import assert from 'node:assert/strict';
import test from 'node:test';
import { filtersToCsv } from '../src/csv.ts';
import {
  buildFilters,
  parseArgs,
  parseRange,
  splitRange,
  toHexBlock,
} from '../src/evfilter.ts';
import { normalizeTopic, parseTopicArgs } from '../src/topics.ts';

test('parseRange accepts decimal and hex', () => {
  assert.deepEqual(parseRange('18000000-18001000'), {
    from: 18000000,
    to: 18001000,
  });
  assert.deepEqual(parseRange('0x10-0x12'), { from: 16, to: 18 });
  assert.deepEqual(parseRange('42'), { from: 42, to: 42 });
});

test('parseRange rejects reversed ranges', () => {
  assert.throws(() => parseRange('20-10'), /start is after end/);
});

test('parseBlockNumber rejects junk', () => {
  assert.throws(() => parseRange('0xzz-1'), /invalid block number/);
});

test('splitRange keeps inclusive windows', () => {
  assert.deepEqual(splitRange({ from: 10, to: 14 }, 2), [
    { from: 10, to: 11 },
    { from: 12, to: 13 },
    { from: 14, to: 14 },
  ]);
  assert.deepEqual(splitRange({ from: 10, to: 14 }, 0), [
    { from: 10, to: 14 },
  ]);
});

test('buildFilters emits hex block bounds', () => {
  const filters = buildFilters({ from: 16, to: 18 }, [['0xdd']], 2);
  assert.equal(filters.length, 2);
  assert.deepEqual(filters[0], {
    fromBlock: '0x10',
    toBlock: '0x11',
    topics: [['0xdd']],
  });
  assert.equal(toHexBlock(18), '0x12');
});

test('parseTopicArgs normalizes alternatives', () => {
  assert.deepEqual(parseTopicArgs(['0xDD,0xaa', '0xdd']), [['0xdd', '0xaa']]);
  assert.throws(() => normalizeTopic('0xabc'), /even-length/);
  assert.throws(() => normalizeTopic('dd'), /start with 0x/);
});

test('parseArgs reads repeatable flags', () => {
  const options = parseArgs([
    '100-200',
    '--topic',
    '0xdd',
    '--topic',
    '0xaa',
    '--window',
    '50',
    '--csv',
  ]);
  assert.equal(options.range, '100-200');
  assert.deepEqual(options.topics, ['0xdd', '0xaa']);
  assert.equal(options.window, 50);
  assert.equal(options.csv, true);
});

test('csv export includes header and rows', () => {
  const csv = filtersToCsv([
    { fromBlock: '0x10', toBlock: '0x11', topics: [['0xdd', '0xaa']] },
  ]);
  assert.equal(
    csv,
    'from_block,to_block,topic_count,topics\n0x10,0x11,2,0xdd|0xaa\n',
  );
});
