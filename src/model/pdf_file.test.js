import { expect, it } from 'vitest';
import { pdfFile } from './pdf_file.js';

/** @import { Book } from './format.js' */

/** @type {Book} */
const book = {
  format: 1,
  id: 'nexus',
  type: 'ideas',
  title: 'Nexus',
  author: 'Yuval Noah Harari',
  parts: [],
};

it('names the file with the surname, the title, the year, the type and the limit', () => {
  expect(pdfFile({ ...book, year: 2024, upTo: 'Chapter 3' })).toEqual({
    href: 'pdf/nexus.pdf',
    download: 'Harari - Nexus (2024) - Ideas - to Chapter 3.pdf',
    type: 'application/pdf',
  });
});

it('leaves out the characters that a file name cannot have', () => {
  expect(pdfFile({ ...book, title: 'What? A/B: "C"' }).download).toBe(
    'Harari - What AB C - Ideas.pdf',
  );
});
