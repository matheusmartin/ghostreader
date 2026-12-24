import { describe, expect, it } from 'vitest';
import { richRuns, sceneTextRuns } from './text.js';

describe('richRuns', () => {
  it('splits the text at the bold marks and sets the quotes', () => {
    expect(richRuns('He said "no" to **both** kings')).toEqual([
      { text: 'He said “no” to ', bold: false },
      { text: 'both', bold: true },
      { text: ' kings', bold: false },
    ]);
  });

  it('keeps HTML as text', () => {
    expect(richRuns('<b>x</b>')).toEqual([{ text: '<b>x</b>', bold: false }]);
  });
});

describe('sceneTextRuns', () => {
  it('finds the time and the place', () => {
    expect(sceneTextRuns('{That night} Maude waits in [the kitchen].')).toEqual(
      [
        { kind: 'when', parts: ['That night'] },
        ' Maude waits in ',
        { kind: 'where', parts: ['the kitchen'] },
        '.',
      ],
    );
  });

  it('finds a mark inside another one', () => {
    expect(sceneTextRuns('[the **old** house]')).toEqual([
      {
        kind: 'where',
        parts: ['the ', { kind: 'bold', parts: ['old'] }, ' house'],
      },
    ]);
  });
});
