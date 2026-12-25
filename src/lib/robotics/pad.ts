/** Connects the joystick of Pad.astro: drag it, or use the arrow keys, and Q and E to turn. */
export interface Stick {
  /** −1 to 1. Up on the pad is ahead, and to the left is positive, as everywhere in wheels.ts. */
  ahead: number;
  left: number;
  turn: number;
}
const keys: Record<string, Partial<Stick>> = { ArrowUp: { ahead: 1 }, ArrowDown: { ahead: -1 }, ArrowLeft: { left: 1 }, ArrowRight: { left: -1 }, q: { turn: 1 }, e: { turn: -1 } };

export function joystick(root: HTMLElement, changed: () => void): Stick {
  const stick: Stick = { ahead: 0, left: 0, turn: 0 };
  const pad = root.querySelector<HTMLElement>('[data-pad]')!;
  const lean = (ahead: number, left: number) => {
    const size = Math.max(1, Math.hypot(ahead, left));
    stick.ahead = ahead / size;
    stick.left = left / size;
    pad.style.setProperty('--x', String(-stick.left));
    pad.style.setProperty('--y', String(-stick.ahead));
    changed();
  };
  const point = (e: PointerEvent) => {
    const box = pad.getBoundingClientRect();
    const far = box.width * 0.36;
    lean(-(e.clientY - box.top - box.height / 2) / far, -(e.clientX - box.left - box.width / 2) / far);
  };
  pad.addEventListener('pointerdown', (e) => {
    pad.setPointerCapture(e.pointerId);
    point(e);
  });
  pad.addEventListener('pointermove', (e) => pad.hasPointerCapture(e.pointerId) && point(e));
  for (const name of ['pointerup', 'pointercancel'] as const) pad.addEventListener(name, () => lean(0, 0));

  const down = new Set<string>();
  const press = () => {
    const sum = (part: keyof Stick) => [...down].reduce((all, key) => all + (keys[key]![part] ?? 0), 0);
    stick.turn = sum('turn');
    lean(sum('ahead'), sum('left'));
  };
  const keyOf = (e: KeyboardEvent) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
  pad.addEventListener('keydown', (e) => {
    if (!(keyOf(e) in keys) || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (down.has(keyOf(e))) return;
    down.add(keyOf(e));
    press();
  });
  pad.addEventListener('keyup', (e) => down.delete(keyOf(e)) && press());
  pad.addEventListener('blur', () => {
    down.clear();
    press();
  });

  root.querySelectorAll<HTMLButtonElement>('[data-turn]').forEach((b) => {
    const hold = (on: boolean) => {
      stick.turn = on ? Number(b.dataset.turn) : 0;
      b.toggleAttribute('data-held', on);
      changed();
    };
    b.addEventListener('pointerdown', (e) => {
      b.setPointerCapture(e.pointerId);
      hold(true);
    });
    for (const name of ['pointerup', 'pointercancel', 'blur'] as const) b.addEventListener(name, () => hold(false));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('keydown', (e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && hold(true));
    b.addEventListener('keyup', () => hold(false));
  });
  return stick;
}
