/**
 * Notes in the margin: where the cards beside a wide document go. Pure
 * arithmetic, shared by the VS Code preview and the app, which each measure
 * their own highlights and cards.
 */

/** Scroller width (px) from which the margin shows. */
export const MARGIN_MIN_SCROLLER = 820;
/** Between the text column and the margin. */
export const MARGIN_GAP = 24;
/** Between cards. */
export const CARD_GAP = 8;
/** The document column's widest. */
export const TEXT_MAX = 880;

/** The margin's width for a scroller this wide, or undefined when there isn't room. */
export function marginWidth(scrollerWidth: number): number | undefined {
  if (scrollerWidth < MARGIN_MIN_SCROLLER) {
    return undefined;
  }
  return Math.max(200, Math.min(300, Math.round(scrollerWidth * 0.28)));
}

export interface MarginItem {
  id: string;
  /** The top the card wants: level with its highlight. */
  anchor: number;
  height: number;
}

/**
 * Card tops, in anchor order and without overlaps: a card that would overlap
 * the one before it moves down. The active card sits level with its highlight,
 * and the cards above it move up to make room, as long as they stay below `minTop`.
 */
export function layoutCards(items: MarginItem[], opts: { gap?: number; activeId?: string; minTop?: number } = {}): Map<string, number> {
  const gap = opts.gap ?? CARD_GAP;
  const minTop = opts.minTop ?? -Infinity;
  const sorted = items.map((item, i) => ({ item, i })).sort((a, b) => a.item.anchor - b.item.anchor || a.i - b.i).map((x) => x.item);
  const tops: number[] = new Array(sorted.length);
  const k = opts.activeId === undefined ? -1 : sorted.findIndex((x) => x.id === opts.activeId);

  const down = (from: number) => {
    for (let i = from; i < sorted.length; i++) {
      const floor = i === 0 ? minTop : tops[i - 1] + sorted[i - 1].height + gap;
      tops[i] = Math.max(sorted[i].anchor, floor);
    }
  };

  if (k < 0) {
    down(0);
  } else {
    tops[k] = Math.max(sorted[k].anchor, minTop);
    for (let i = k - 1; i >= 0; i--) {
      tops[i] = Math.min(sorted[i].anchor, tops[i + 1] - gap - sorted[i].height);
    }
    // Pushed above the top: move the whole block down, the active card with it.
    const shift = sorted.length && tops[0] < minTop ? minTop - tops[0] : 0;
    for (let i = 0; i <= k; i++) {
      tops[i] += shift;
    }
    down(k + 1);
  }
  return new Map(sorted.map((x, i) => [x.id, tops[i]]));
}
