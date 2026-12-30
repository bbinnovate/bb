// Station board lettering, shared by the HTML board and the drawn one so they line up exactly.
// Sizes are in percent of the board's width.
export const RATIO = 32 / 15;
export function lay(name: string) {
  const w = name.split(" ");
  let lines = [name];
  if (name.length > 11 && w.length > 1) {
    let best = 1,
      gap = 1e9;
    for (let i = 1; i < w.length; i++) {
      const d = Math.abs(
        w.slice(0, i).join(" ").length - w.slice(i).join(" ").length,
      );
      if (d < gap) {
        gap = d;
        best = i;
      }
    }
    lines = [w.slice(0, best).join(" "), w.slice(best).join(" ")];
  }
  const longest = Math.max(...lines.map((l) => l.length));
  const two = lines.length > 1,
    tail = two && /[gjpqy]/.test(lines[lines.length - 1]); // a hanging tail needs room above the Hindi line
  return {
    lines,
    size: Math.min(two ? (tail ? 12.8 : 13.5) : 22, 88 / (longest * 0.47)),
    lift: tail ? 0.9 : 0,
  };
}
