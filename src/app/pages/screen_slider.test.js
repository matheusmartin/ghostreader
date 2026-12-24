import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildPlan } from '../../model/plan.js';
import { BOOK } from '../testing/book.js';
import { ScreenSlider } from './screen_slider.js';

const SIZE = 1000;

describe('drag', () => {
  /** @type {ScreenSlider} */
  let slider;
  const arrived = vi.fn();
  const keys = () => slider.slides.map(({ index }) => index);

  beforeEach(() => {
    vi.clearAllMocks();
    slider = new ScreenSlider({
      plan: buildPlan(BOOK),
      start: 1,
      size: () => SIZE,
      reducedMotion: () => true,
      changed: () => {},
      arrived,
    });
  });

  it('brings in the neighbour of the direction, and goes to it after a long drag', () => {
    slider.dragStart('y', -10);
    expect(keys()).toEqual([1, 2]);
    slider.dragMove(-400);
    expect(slider.slides.map(({ offset }) => offset)).toEqual([-400, 600]);
    slider.dragEnd(-400, 0);
    expect(keys()).toEqual([2]);
    expect(arrived).toHaveBeenCalledExactlyOnceWith(slider.at);
  });

  it('brings in the other neighbour when the finger crosses the start point', () => {
    slider.dragStart('y', -10);
    slider.dragMove(10);
    expect(keys()).toEqual([1, 0]);
  });

  it('springs back after a short drag, and when the browser takes the touch', () => {
    slider.dragStart('y', -40);
    slider.dragEnd(-40, 0);
    expect(keys()).toEqual([1]);
    slider.dragStart('x', -600);
    slider.dragCancel();
    expect(keys()).toEqual([1]);
    expect(slider.slides[0].offset).toBe(0);
    expect(arrived).not.toHaveBeenCalled();
  });

  it('resists past the first screen', () => {
    slider.jump(0);
    slider.dragStart('y', 300);
    expect(keys()).toEqual([0]);
    expect(slider.slides[0].offset).toBeGreaterThan(0);
    expect(slider.slides[0].offset).toBeLessThan(300);
  });
});
