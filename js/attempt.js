// Дата UTC задаёт одну и ту же улицу для всех часовых поясов.
export const dailyDate = () => new Date().toISOString().slice(0, 10);

export function dailyConfig(day) {
  const seed = Number(day.replaceAll('-', ''));
  const networks = [['w', 'e'], ['w', 'g'], ['e', 'g']];
  return { w: 6, h: 8, seed, nets: networks[seed % networks.length], turn: 'leaf', blocks: 2 };
}

// Сохраняем только изменяемые части поля. Геометрию и анимацию игра создаёт заново.
export function snapshot(level, moves) {
  return {
    moves, limit: level.limit,
    cells: level.cells.map(c => [c.rot, c.left ?? null, !!c.hidden]),
  };
}

export function restore(level, saved) {
  if (!saved || !Number.isSafeInteger(saved.moves) || saved.moves < 0 ||
      !Number.isSafeInteger(saved.limit) || saved.limit < level.limit || saved.moves > saved.limit ||
      !Array.isArray(saved.cells) || saved.cells.length !== level.cells.length) return false;
  const valid = saved.cells.every((value, i) => {
    if (!Array.isArray(value) || value.length !== 3) return false;
    const [rot, left, hidden] = value, cell = level.cells[i];
    return Number.isInteger(rot) && rot >= 0 && rot < 4 &&
      (cell.left == null ? left === null : Number.isInteger(left) && left >= 0 && left <= cell.left) &&
      typeof hidden === 'boolean' && (!hidden || cell.hidden);
  });
  if (!valid) return false;
  level.limit = saved.limit;
  level.cells.forEach((c, i) => {
    const [rot, left, hidden] = saved.cells[i];
    c.rot = rot;
    if (left !== null) c.left = left;
    c.hidden = hidden;
  });
  return true;
}
