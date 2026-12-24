import { useCallback, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { buildPlan, locate } from '../model/plan.js';
import { parseRoute, readHash } from '../model/route.js';
import { HoldRing } from './components/hold_ring.jsx';
import { Menu } from './components/menu.jsx';
import { MenuContext, MenuHost } from './menu_host.js';
import { CheckPage } from './pages/check_page.jsx';
import { LibraryPage } from './pages/library_page.jsx';
import { PrintPage } from './pages/print_page.jsx';
import { ReaderPage } from './pages/reader_page.jsx';

/**
 * @import { JSX } from 'preact'
 * @import { Book } from '../model/format.js'
 * @import { Plan, PlanScreen } from '../model/plan.js'
 * @import { Platform } from './platform.js'
 */

/**
 * The page of an address, when its book is loaded.
 * @typedef {{ name: 'library' } | { name: 'read'; plan: Plan; start: number } |
 *     { name: 'print'; book: Book } | { name: 'check'; plan: Plan }} Page
 */

/**
 * The root of the UI: the page of the address, and over it the menu.
 * @param {object} props
 * @param {Platform} props.platform
 * @returns {JSX.Element}
 */
export function App({ platform }) {
  const [menu] = useState(() => new MenuHost(platform.now));
  return (
    <MenuContext.Provider value={menu}>
      <CurrentPage platform={platform} />
      <HoldRing platform={platform} />
      <Menu platform={platform} />
    </MenuContext.Provider>
  );
}

/**
 * @param {object} props
 * @param {Platform} props.platform
 * @returns {JSX.Element | null}
 */
function CurrentPage({ platform }) {
  const { address } = platform;
  const { page, visit } = usePage(platform);
  /**
   * True when the reader was opened from the library, so "back" can use the
   * browser history.
   */
  const openedFromLibrary = useRef(false);
  useLayoutEffect(() => {
    if (!page) return;
    if (page.name === 'library') openedFromLibrary.current = false;
    document.title =
      page.name === 'print'
        ? `${page.book.title} – PDF – Ghostreader`
        : 'Ghostreader';
  }, [page]);

  /** @param {string} bookId */
  const open = (bookId) => {
    // Full screen needs the tap that opens the book, so ask now, before the
    // route changes.
    void platform.enterFullscreen();
    openedFromLibrary.current = true;
    address.go(readHash(bookId));
  };
  const leave = useCallback(() => {
    if (openedFromLibrary.current) address.back();
    else address.replace('#/');
  }, [address]);

  switch (page?.name) {
    case 'library':
      return <LibraryPage key={visit} platform={platform} onOpen={open} />;
    case 'read':
      return (
        <ReaderPage
          key={visit}
          platform={platform}
          plan={page.plan}
          start={page.start}
          onExit={leave}
          // Keep the address in step with the screen: a reload, a bookmark or a
          // shared link opens the same screen. Nothing is saved.
          onArrive={(at) => address.note(screenHash(page.plan.book, at))}
        />
      );
    case 'print':
      return (
        <PrintPage
          key={visit}
          platform={platform}
          book={page.book}
          onBack={leave}
        />
      );
    case 'check':
      return <CheckPage key={visit} plan={page.plan} />;
    default:
      return null;
  }
}

/**
 * The address of a screen. The cover is the book's own address.
 * @param {Book} book
 * @param {PlanScreen} at
 * @returns {string}
 */
function screenHash(book, { chapter, inChapter }) {
  return chapter.kind === 'cover'
    ? readHash(book.id)
    : readHash(book.id, chapter.id, inChapter);
}

/**
 * The page of the address. While a book loads, the page before it stays.
 * @param {Platform} platform
 * @returns {{ page: Page | null; visit: number }} `visit` changes at each new
 *     address, so each visit has a new page.
 */
function usePage({ address, books }) {
  const [state, setState] = useState({
    page: /** @type {Page | null} */ (null),
    visit: 0,
  });
  useLayoutEffect(() => {
    let visit = 0;
    const show = async () => {
      const mine = ++visit;
      const route = parseRoute(address.hash());
      if (route.name === 'library') {
        setState({ page: { name: 'library' }, visit });
        return;
      }
      // An old link may name a style file of the book ("plexus-fiction-recap").
      const resolved = books.resolve(route.bookId);
      if (resolved && resolved !== route.bookId) {
        const rest = address.hash().split('/').slice(3).join('/');
        address.replace(
          `#/${route.name}/${encodeURIComponent(resolved)}${rest ? `/${rest}` : ''}`,
        );
        return;
      }
      // Without a connection the book does not load: the library then says so.
      const loaded = await books.load(route.bookId).catch(() => null);
      if (mine !== visit) return;
      if (!loaded?.book) {
        address.replace('#/');
        return;
      }
      const { book } = loaded;
      if (route.name === 'print') {
        setState({ page: { name: 'print', book }, visit });
        return;
      }
      const plan = buildPlan(book);
      if (route.name === 'check') {
        setState({ page: { name: 'check', plan }, visit });
        return;
      }
      // A link or a reload can name a screen; otherwise the book opens at its
      // cover.
      const start =
        (route.chapterId !== null
          ? locate(plan, route.chapterId, route.n ?? 0)
          : null) ?? 0;
      setState({ page: { name: 'read', plan, start }, visit });
    };
    const stop = address.onChange(() => void show());
    void show();
    return () => {
      visit = -1;
      stop();
    };
  }, [address, books]);
  return state;
}
