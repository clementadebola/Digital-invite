/** A photo edge that ends in loose threads, like the fringe on a length of aso-oke. */
const lengths = [4, 9, 6, 12, 7, 10, 3, 8, 13, 6, 10, 5, 11, 7, 12, 4, 9, 6, 11, 8, 3, 10, 7, 12, 5, 9, 6, 11, 4, 8];
const points = lengths.flatMap((length, index) => {
  const left = 100 - (index / lengths.length) * 100;
  const right = 100 - ((index + 0.72) / lengths.length) * 100;
  const next = 100 - ((index + 1) / lengths.length) * 100;
  return [`${left.toFixed(2)}% ${100 - 13 + length}%`, `${right.toFixed(2)}% ${100 - 13 + length}%`, `${right.toFixed(2)}% 84%`, `${next.toFixed(2)}% 84%`];
});
export const fringe = `polygon(0 0, 100% 0, ${points.join(', ')}, 0 84%)`;
