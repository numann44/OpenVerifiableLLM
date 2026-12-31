import { describe, it, expect } from 'vitest';
import { parseReleaseHashes } from '../scripts/fetch-evidence.mjs';

const HASH_A = 'a'.repeat(64);
const HASH_B = 'b'.repeat(64);
const HASH_C = 'c'.repeat(64);

describe('parseReleaseHashes', () => {
  it('parses text-mode and binary-mode GNU sha256sum entries', () => {
    const manifest = [
      `${HASH_A} *ckpt-00000.pt`,
      `${HASH_B}  chain.jsonl`,
      `${HASH_C}  *base-model.pt`,
    ].join('\n');

    expect(parseReleaseHashes(manifest)).toEqual({
      'ckpt-00000.pt': HASH_A,
      'chain.jsonl': HASH_B,
      'base-model.pt': HASH_C,
    });
  });

  it('handles CRLF line endings, blank lines, and paths with spaces', () => {
    const manifest = `\r\n${HASH_A} *ckpt-00001.pt\r\n\r\n${HASH_B}  dir/my file.pt\r\n`;

    expect(parseReleaseHashes(manifest)).toEqual({
      'ckpt-00001.pt': HASH_A,
      'dir/my file.pt': HASH_B,
    });
  });

  it('strips only one leading binary-mode asterisk and skips bare asterisk entries', () => {
    const manifest = [
      `${HASH_A} *`,
      `${HASH_B} **double-star.pt`,
      `${HASH_C}`,
    ].join('\n');

    expect(parseReleaseHashes(manifest)).toEqual({
      '*double-star.pt': HASH_B,
    });
  });
});
