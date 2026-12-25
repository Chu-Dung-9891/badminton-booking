// Mã QR minh hoạ cho thanh toán giả lập: vẽ hoàn toàn bằng SVG, không gọi dịch vụ ngân hàng nào.
// Các ô được sinh cố định từ nội dung chuyển khoản để mỗi lượt đặt có một mã khác nhau.

const GRID = 25;
const QUIET = 1;
const SIZE = GRID + QUIET * 2;

type Finder = { x: number; y: number };

const FINDERS: Finder[] = [
  { x: 0, y: 0 },
  { x: GRID - 7, y: 0 },
  { x: 0, y: GRID - 7 },
];

function isFinderZone(x: number, y: number): boolean {
  return FINDERS.some((f) => x >= f.x - 1 && x <= f.x + 7 && y >= f.y - 1 && y <= f.y + 7);
}

function hashCell(x: number, y: number, seed: string): number {
  const input = `${seed}:${x}:${y}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 100;
}

function buildModules(seed: string): { x: number; y: number }[] {
  const cells: { x: number; y: number }[] = [];

  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (isFinderZone(x, y)) continue;

      let dark = hashCell(x, y, seed) < 46;
      // Đường canh giờ (timing pattern) giúp mã trông giống QR thật
      if (x === 6 || y === 6) dark = (x + y) % 2 === 0;
      // Ô căn chỉnh nhỏ ở góc dưới phải
      const dx = x - (GRID - 9);
      const dy = y - (GRID - 9);
      if (Math.max(Math.abs(dx), Math.abs(dy)) === 1 || (dx === 0 && dy === 0)) dark = true;
      if (Math.max(Math.abs(dx), Math.abs(dy)) === 2) dark = false;

      if (dark) cells.push({ x, y });
    }
  }

  return cells;
}

function FinderPattern({ x, y }: Finder) {
  return (
    <g transform={`translate(${x + QUIET} ${y + QUIET})`}>
      <rect width="7" height="7" className="fill-slate-900" />
      <rect x="1" y="1" width="5" height="5" className="fill-white" />
      <rect x="2" y="2" width="3" height="3" className="fill-slate-900" />
    </g>
  );
}

export function QrPlaceholder({ value, className }: { value: string; className?: string }) {
  const modules = buildModules(value);

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className={className}
      role="img"
      aria-label="Mã QR chuyển khoản giả lập"
      shapeRendering="crispEdges"
    >
      <rect width={SIZE} height={SIZE} className="fill-white" />
      {FINDERS.map((finder) => (
        <FinderPattern key={`${finder.x}-${finder.y}`} {...finder} />
      ))}
      {modules.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x + QUIET}
          y={cell.y + QUIET}
          width="1"
          height="1"
          className="fill-slate-900"
        />
      ))}
    </svg>
  );
}
