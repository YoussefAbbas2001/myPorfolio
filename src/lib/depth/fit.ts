/** A formula wider than the page gets smaller letters, so that it can be read at once. Below 70% it scrolls sideways instead. */
export function fitFormulas(root: HTMLElement): () => void {
  const widths = new WeakMap<Element, number>();
  const watch = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      const box = target as HTMLElement;
      // Hidden in a closed derivation, or only the height changed.
      if (!contentRect.width || widths.get(box) === contentRect.width) continue;
      widths.set(box, contentRect.width);
      box.style.fontSize = '';
      if (box.scrollWidth <= box.clientWidth) continue;
      const small = Math.max(0.7, (box.clientWidth / box.scrollWidth) * 0.98);
      box.style.fontSize = `${parseFloat(getComputedStyle(box).fontSize) * small}px`;
    }
  });
  root.querySelectorAll('[data-formula]').forEach((box) => watch.observe(box));
  return () => watch.disconnect();
}
