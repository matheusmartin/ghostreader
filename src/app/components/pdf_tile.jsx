import { useState } from 'preact/hooks';
import { printHash } from '../../model/route.js';
import { pdfFile } from '../../model/pdf_file.js';
import { Icon } from './icon.jsx';
import './menu_tile.css';

/**
 * @import { JSX } from 'preact'
 * @import { Book } from '../../model/format.js'
 * @import { Platform } from '../platform.js'
 */

/**
 * The menu's button that downloads the PDF of a book, in the colours of the
 * theme in use. In development there is no built PDF, so it opens the print
 * view.
 * @param {object} props
 * @param {Platform} props.platform
 * @param {Book} props.book
 * @returns {JSX.Element}
 */
export function PdfTile({ platform, book }) {
  const [busy, setBusy] = useState(false);
  if (!platform.hasPdfs) {
    return (
      <a
        class="menu-tile"
        href={printHash(book.id)}
        title="Print view (the PDF is built when the app is built)"
      >
        <Icon name="download" />
        <span>Download PDF</span>
      </a>
    );
  }

  /** @param {MouseEvent} event */
  const download = async (event) => {
    // The built file has the colours of Paper: the browser downloads it as it
    // is.
    if (platform.theme.inUse() === 'paper' && !busy) return;
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    await platform.downloadPdf(book);
    setBusy(false);
  };
  return (
    <a
      class="menu-tile"
      {...pdfFile(book)}
      onClick={(event) => void download(event)}
    >
      <Icon name="download" />
      <span>{busy ? 'Making the PDF…' : 'Download PDF'}</span>
    </a>
  );
}
