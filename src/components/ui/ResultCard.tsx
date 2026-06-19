interface Props {
  label: string;
  value: string;
  unit?: string;
  accentHex?: string;
}

export function ResultCard({ label, value, unit, accentHex = '#3b82f6' }: Props) {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
      <div className="text-xs text-slate-500 mb-2">{label}</div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-mono text-xl font-bold" style={{ color: accentHex }}>
          {value}
        </span>
        {unit && <span className="text-xs text-slate-500">{unit}</span>}
      </div>
    </div>
  );
}
