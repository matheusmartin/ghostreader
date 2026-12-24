// Book read mode. The stage shows one screen at a time. screen_slider.js moves
// the screens; this page gives it the input: swipes, keys and the wheel.

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'preact/hooks';
import { guideLabel } from '../../model/format.js';
import { attachSwipe } from '../../services/gestures.js';
import { attachKeys, attachWheel } from '../../services/keys.js';
import { BookContents } from '../components/book_contents.jsx';
import { Hud } from '../components/hud.jsx';
import { MenuTile } from '../components/menu_tile.jsx';
import { PdfTile } from '../components/pdf_tile.jsx';
import { usePageMenu } from '../menu_host.js';
import { Screen } from '../screens/screen.jsx';
import { ScreenSlider } from './screen_slider.js';
import './reader_page.css';

/**
 * @import { JSX } from 'preact'
 * @import { Plan, PlanScreen } from '../../model/plan.js'
 * @import { Move } from '../../services/keys.js'
 * @import { Platform } from '../platform.js'
 * @import { ScreenContext } from '../screens/screen.jsx'
 * @import { Slide } from './screen_slider.js'
 */

/**
 * @param {object} props
 * @param {Platform} props.platform
 * @param {Plan} props.plan
 * @param {number} props.start The index of the first screen to show.
 * @param {() => void} props.onExit Leaves the book (back to the library).
 * @param {(at: PlanScreen) => void} props.onArrive Runs on every arrival at a
 *     screen.
 * @returns {JSX.Element}
 */
export function ReaderPage({ platform, plan, start, onExit, onArrive }) {
  const stage = useRef(/** @type {HTMLElement | null} */ (null));
  const [, redraw] = useReducer((/** @type {number} */ n) => n + 1, 0);
  const [slider] = useState(
    () =>
      new ScreenSlider({
        plan,
        start,
        size: (axis) =>
          (axis === 'x'
            ? stage.current?.clientWidth
            : stage.current?.clientHeight) ?? 0,
        reducedMotion: platform.reducedMotion,
        changed: () => redraw(undefined),
        arrived: onArrive,
      }),
  );
  const context = useMemo(
    () => ({
      plan,
      jump: (/** @type {number} */ i) => slider.jump(i),
      exit: onExit,
    }),
    [slider],
  );

  const menu = usePageMenu({
    label: guideLabel(plan.book),
    title: plan.book.title,
    sub: plan.book.author,
    actions: () => (
      <>
        <MenuTile
          icon="library"
          label="Library"
          onClick={() => {
            menu.close();
            onExit();
          }}
        />
        <PdfTile platform={platform} book={plan.book} />
      </>
    ),
    sections: () => (
      <BookContents
        plan={plan}
        at={slider.at}
        onPick={(index) => {
          menu.close();
          slider.jump(index);
        }}
      />
    ),
  });

  useLayoutEffect(() => {
    const el = /** @type {HTMLElement} */ (stage.current);
    /** @param {Move} m */
    const move = (m) => {
      // Esc and Enter open and close the menu everywhere in the app
      // (components/menu.jsx).
      if (m !== 'menu' && !menu.isOpen) slider.move(m);
    };
    const refit = () => slider.refit();
    const stops = [
      attachSwipe(el, {
        start(axis, d) {
          if (!menu.isOpen) slider.dragStart(axis, d);
        },
        move: (_axis, d) => slider.dragMove(d),
        end: (_axis, d, v) => slider.dragEnd(d, v),
        cancel: () => slider.dragCancel(),
        // A tap does nothing on its own: buttons inside a screen (quiz, book
        // map) handle their taps.
        tap: () => {},
      }),
      attachKeys(move),
      attachWheel(el, move),
      () => removeEventListener('resize', refit),
      () => slider.stop(),
    ];
    addEventListener('resize', refit);
    return () => stops.forEach((stop) => stop());
  }, [slider, menu]);

  useEffect(() => platform.keepAwake(), [platform]);

  return (
    <div class="reader">
      <main class="stage" ref={stage}>
        {slider.slides.map((slide) => (
          <SlideView
            key={slide.id}
            slide={slide}
            slider={slider}
            context={context}
          />
        ))}
      </main>
      <Hud plan={plan} at={slider.at} />
    </div>
  );
}

/**
 * A screen on the stage. It gives its element to the slider, which places, fits
 * and moves it.
 * @param {object} props
 * @param {Slide} props.slide
 * @param {ScreenSlider} props.slider
 * @param {ScreenContext} props.context
 * @returns {JSX.Element}
 */
function SlideView({ slide, slider, context }) {
  const el = useRef(/** @type {HTMLElement | null} */ (null));
  useLayoutEffect(() => {
    if (el.current) slider.mounted(slide, el.current);
  }, [slide, slider]);
  // The content does not change: a move of the reader does not draw it again.
  return useMemo(
    () => (
      <Screen
        at={context.plan.screens[slide.index]}
        context={context}
        screenRef={el}
      />
    ),
    [slide, context],
  );
}
