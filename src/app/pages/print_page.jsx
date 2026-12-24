// The PDF: the whole book on A4 pages, built from the same book file as the
// app.
//
//   cover       title, author, book map and contents
//   chapters    one page (or more) per chapter: every block for the PDF,
//               including the ones marked only: "pdf" (detail the phone screens
//               leave out), in a wider layout
//   answers     the answers of every "Test yourself", by chapter
//
// scripts/build-pdfs.js opens #/print/<book> in Chromium and saves it as
// dist/pdf/<book>.pdf. That file has Paper's colours; services/pdf.js changes
// them to the reader's theme at the download. In a browser, the pages show the
// reader's theme, and the toolbar's button opens the print dialog ("Save as
// PDF").

import { useLayoutEffect, useMemo } from 'preact/hooks';
import { guideLabel } from '../../model/format.js';
import { threadList } from '../../model/plan.js';
import { buildPrintPlan, contentsRows } from '../../model/print_plan.js';
import { PRINT_WIDTH } from '../charts/widths.js';
import { BookMap } from '../components/book_map.jsx';
import { Button } from '../components/button.jsx';
import { Caption } from '../components/figure.jsx';
import { Jacket } from '../components/jacket.jsx';
import { Label } from '../components/label.jsx';
import { MenuTile } from '../components/menu_tile.jsx';
import { Rich } from '../components/rich.jsx';
import { usePageMenu } from '../menu_host.js';
import { Block } from '../screens/block.jsx';
import { ChartBlock } from '../screens/chart_block.jsx';
import { Scenes } from '../screens/scenes.jsx';
import './print_page.css';

/**
 * @import { ComponentChildren, JSX } from 'preact'
 * @import { Book, QuizScreen } from '../../model/format.js'
 * @import { Plan } from '../../model/plan.js'
 * @import { PrintBlock, PrintChapter } from '../../model/print_plan.js'
 * @import { Platform } from '../platform.js'
 */

/**
 * @param {object} props
 * @param {Platform} props.platform
 * @param {Book} props.book
 * @param {() => void} props.onBack
 * @returns {JSX.Element}
 */
export function PrintPage({ platform, book, onBack }) {
  const { plan, chapters } = useMemo(() => buildPrintPlan(book), [book]);
  const withQuiz = chapters.filter((c) => c.quizzes.length > 0);
  const menu = usePageMenu({
    label: `${guideLabel(book)} · PDF`,
    title: book.title,
    sub: book.author,
    actions: () => (
      <>
        <MenuTile
          icon="back"
          label="Back"
          onClick={() => {
            menu.close();
            onBack();
          }}
        />
        <MenuTile
          icon="print"
          label="Print or save"
          onClick={() => {
            menu.close();
            platform.print();
          }}
        />
      </>
    ),
  });
  usePrintReady();

  return (
    <div class="print-view">
      <div class="print-toolbar">
        <Button text="Back" onClick={onBack} />
        <span class="print-note">{`${guideLabel(book)} · A4`}</span>
        <Button text="Print or save as PDF" onClick={platform.print} primary />
      </div>
      <div class="print">
        <CoverPage book={book} plan={plan} />
        {chapters.map((printed) => (
          <ChapterPage printed={printed} />
        ))}
        {withQuiz.length > 0 && <AnswersPage chapters={withQuiz} />}
      </div>
    </div>
  );
}

/**
 * Tells scripts/build-pdfs.js when the page is ready: `data-print-ready` on the
 * root element.
 */
function usePrintReady() {
  useLayoutEffect(() => {
    const html = document.documentElement;
    let open = true;
    html.classList.add('printing');
    void document.fonts?.ready.then(() =>
      requestAnimationFrame(() => {
        if (open) html.dataset.printReady = '1';
      }),
    );
    return () => {
      open = false;
      html.classList.remove('printing');
      delete html.dataset.printReady;
    };
  }, []);
}

/**
 * @param {object} props
 * @param {Book} props.book
 * @param {Plan} props.plan
 * @returns {JSX.Element}
 */
function CoverPage({ book, plan }) {
  return (
    <section class="pg pg-cover">
      <Jacket book={book} printed />
      <BookMap plan={plan} />
      <nav class="pcontents" aria-label="Contents">
        <Label>Contents</Label>
        {plan.parts.map((part) => (
          <div class="pc-part">
            {part.kicker && <h3 class="pc-kicker">{part.kicker}</h3>}
            <ol>
              {contentsRows(part).map((row) => (
                <li class={row.later ? 'later' : ''}>
                  <span class="pc-num">{row.number}</span>
                  <span class="pc-title">{row.title}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </nav>
    </section>
  );
}

/**
 * The head of a page: a large number, and a title with a label over it.
 * @param {object} props
 * @param {string} props.number
 * @param {string} props.label
 * @param {string} props.title
 * @returns {JSX.Element}
 */
function PageHead({ number, label, title }) {
  return (
    <header class="ph">
      <span class="ph-num">{number}</span>
      <div class="ph-text">
        {label && <Label as="span">{label}</Label>}
        <h1 class={title.length > 48 ? 'ph-title long' : 'ph-title'}>
          {title}
        </h1>
      </div>
    </header>
  );
}

/**
 * @param {object} props
 * @param {PrintChapter} props.printed
 * @returns {JSX.Element}
 */
function ChapterPage({ printed }) {
  const { chapter, kicker, sections } = printed;
  return (
    <section class="pg pg-chapter">
      <PageHead number={chapter.number} label={kicker} title={chapter.title} />
      {sections.map(({ section, blocks }) => (
        <div class="psection">
          {section && <h2 class="psec">{section.title}</h2>}
          {blocks.map(({ screen, firstQuestion }) => (
            <div
              class={screen.only === 'pdf' ? 'pblock pdf-only' : 'pblock'}
              data-type={screen.type}
              data-chart={screen.type === 'chart' ? screen.chart : undefined}
            >
              {printBlock({ screen, firstQuestion })}
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}

/**
 * A block in its layout for the PDF. Most are the same as on a phone, in a
 * wider design width.
 * @param {PrintBlock} block
 * @returns {ComponentChildren}
 */
function printBlock({ screen, firstQuestion }) {
  if (screen.type === 'quiz') {
    return <Questions screen={screen} first={firstQuestion} />;
  }
  if (screen.type === 'scenes') {
    return <Scenes screen={screen} width={PRINT_WIDTH} labelAs="span" />;
  }
  if (screen.type === 'chart' && screen.chart === 'threads') {
    const list = threadList(screen);
    return (
      <>
        <ChartBlock screen={screen} width={PRINT_WIDTH} labelAs="span" />
        {list && <Block screen={list} />}
      </>
    );
  }
  return <Block screen={screen} width={PRINT_WIDTH} />;
}

/**
 * @param {object} props
 * @param {QuizScreen} props.screen
 * @param {number} props.first
 * @returns {JSX.Element}
 */
function Questions({ screen, first }) {
  return (
    <>
      <Label as="span">{screen.label}</Label>
      <ol class="pquiz" start={first}>
        {screen.questions.map((question) => (
          <li>
            <Rich text={question.q} />
          </li>
        ))}
      </ol>
      <Caption text="Answers at the end of the guide" />
    </>
  );
}

/**
 * @param {object} props
 * @param {PrintChapter[]} props.chapters
 * @returns {JSX.Element}
 */
function AnswersPage({ chapters }) {
  return (
    <section class="pg pg-answers">
      <PageHead number="A" label="Test yourself" title="Answers" />
      {chapters.map(({ chapter, quizzes }) => (
        <div class="pblock pans">
          <h2 class="psec">{`${chapter.number} · ${chapter.title}`}</h2>
          <ol class="pans-list">
            {quizzes
              .flatMap((quiz) => quiz.questions)
              .map((question, i) => (
                <li value={i + 1}>
                  <Rich as="p" class="pans-q" text={question.q} />
                  <Rich as="p" class="pans-a" text={question.a} />
                </li>
              ))}
          </ol>
        </div>
      ))}
    </section>
  );
}
