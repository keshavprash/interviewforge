export function ScoreLineChart({ data = [], dataKey = "score", secondaryKey, label = "Score trend" }) {
  if (!data.length) return <div className="flex h-full items-center justify-center text-sm text-slate-500">No trend data yet.</div>;
  const width = 600;
  const height = 220;
  const padding = 24;
  const pointString = (key) => data.map((item, index) => {
    const x = padding + (index * (width - padding * 2)) / Math.max(1, data.length - 1);
    const value = Math.min(100, Math.max(0, Number(item[key]) || 0));
    const y = height - padding - (value / 100) * (height - padding * 2);
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} className="h-full w-full" preserveAspectRatio="none">
      {[0, 25, 50, 75, 100].map((value) => { const y = height - padding - (value / 100) * (height - padding * 2); return <g key={value}><line x1={padding} x2={width - padding} y1={y} y2={y} className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="1" /><text x="2" y={y + 4} className="fill-slate-400 text-[11px]">{value}</text></g>; })}
      {secondaryKey && <polyline points={pointString(secondaryKey)} fill="none" stroke="#2563eb" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
      <polyline points={pointString(dataKey)} fill="none" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
