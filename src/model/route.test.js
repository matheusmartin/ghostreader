import { describe, expect, it } from 'vitest';
import { parseRoute, readHash } from './route.js';

describe('routes', () => {
  it('parses library and reader addresses', () => {
    expect(parseRoute('')).toEqual({ name: 'library' });
    expect(parseRoute('#/')).toEqual({ name: 'library' });
    expect(parseRoute('#/read/nexus')).toEqual({
      name: 'read',
      bookId: 'nexus',
      chapterId: null,
      n: null,
    });
    expect(parseRoute('#/read/nexus/ch5/3')).toEqual({
      name: 'read',
      bookId: 'nexus',
      chapterId: 'ch5',
      n: 2,
    });
    expect(parseRoute('#/read/nexus/ch5/0')).toMatchObject({
      name: 'read',
      n: null,
    });
  });

  it('writes addresses that parse back', () => {
    expect(parseRoute(readHash('nexus', 'ch5', 2))).toEqual({
      name: 'read',
      bookId: 'nexus',
      chapterId: 'ch5',
      n: 2,
    });
  });
});
