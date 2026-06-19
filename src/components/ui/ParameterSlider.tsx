interface Props {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  accentHex?: string;
  onChange: (v: number) => void;
}

export function ParameterSlider({
  label, unit, value, min, max, step, accentHex = '#3b82f6', onChange,
}: Props) {
  const display = Number.isInteger(step) ? value.toString() : value.toFixed(1);

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline">
        <span className="text-sm font-medium text-slate-300">{label}</span>
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-sm font-bold" style={{ color: accentHex }}>
            {display}
          </span>
          <span className="text-xs text-slate-500">{unit}</span>
        </div>
      </div>
      <input
        type="range"
        min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="w-full"
        style={{ accentColor: accentHex } as React.CSSProperties}
      />
      <div className="flex justify-between text-xs text-slate-700">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}
