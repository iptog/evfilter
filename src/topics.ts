const HEX_TOPIC = /^0x(?:[0-9a-f]{2}){0,32}$/;

export function normalizeTopic(raw: string): string {
  const value = raw.trim().toLowerCase();
  if (!value.startsWith('0x')) {
    throw new Error(`topic must start with 0x: ${raw}`);
  }
  if (!HEX_TOPIC.test(value)) {
    throw new Error(`topic must be even-length hex up to 32 bytes: ${raw}`);
  }
  if (value === '0x') {
    throw new Error('topic cannot be empty');
  }
  return value;
}

export function parseTopicArgs(values: string[]): string[][] {
  const alternatives: string[] = [];
  for (const value of values) {
    for (const part of value.split(',')) {
      const trimmed = part.trim();
      if (trimmed.length > 0) {
        alternatives.push(normalizeTopic(trimmed));
      }
    }
  }
  return alternatives.length > 0 ? [dedupe(alternatives)] : [];
}

function dedupe(values: string[]): string[] {
  return [...new Set(values)];
}

export function topicSummary(topics: string[][]): string {
  if (topics.length === 0) {
    return 'none';
  }
  return topics.map((group) => group.join('|')).join(';');
}
