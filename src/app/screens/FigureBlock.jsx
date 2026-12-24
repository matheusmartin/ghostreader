import { useLayoutEffect, useMemo, useRef } from 'preact/hooks';
import { sanitizeSvg } from '../../services/sanitize.js';
import { Caption, Figure } from '../components/Figure.jsx';
import { Label } from '../components/Label.jsx';

/**
 * @import { JSX } from 'preact'
 * @import { FigureScreen } from '../../model/format.js'
 */

/**
 * A figure that the book file has as SVG.
 * @param {object} props
 * @param {FigureScreen} props.screen
 * @returns {JSX.Element}
 */
export function FigureBlock({ screen }) {
  const box = useRef(/** @type {HTMLDivElement | null} */ (null));
  const svg = useMemo(() => sanitizeSvg(screen.svg), [screen.svg]);
  // The clean element goes in as it is. A second parse of its text could change what the sanitiser checked.
  useLayoutEffect(() => {
    if (!svg) return;
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', screen.alt);
    box.current?.replaceChildren(svg);
  }, [svg, screen.alt]);
  return (
    <>
      {screen.label && <Label>{screen.label}</Label>}
      {svg ? (
        <Figure svg figureRef={box} />
      ) : (
        <Figure svg>
          <Caption text="This diagram could not be drawn." />
        </Figure>
      )}
      {screen.caption && <Caption text={screen.caption} />}
    </>
  );
}
