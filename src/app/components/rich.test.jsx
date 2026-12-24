import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Rich, SceneText } from './rich.jsx';

afterEach(cleanup);

describe('Rich', () => {
  it('has typographic quotes and bold words, and no HTML from the text', () => {
    const { container } = render(
      <Rich as="p" class="core-text" text={`It's **not** <i>new</i>`} />,
    );
    expect(container.innerHTML).toBe(
      '<p class="core-text">It’s <b>not</b> &lt;i&gt;new&lt;/i&gt;</p>',
    );
  });
});

describe('SceneText', () => {
  it('marks the time and the place of a scene', () => {
    render(<SceneText text="{That night} Maude waits in [the kitchen]." />);
    expect(screen.getByText('That night').className).toBe('when');
    expect(screen.getByText('the kitchen').className).toBe('where');
  });
});
