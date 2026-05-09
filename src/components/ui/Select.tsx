import { type SelectHTMLAttributes } from "react";

type Option = { label: string; value: string };

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange"> & {
  label?: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
};

export function Select({
  label,
  options,
  value,
  onChange,
  className = "",
  disabled,
  ...props
}: SelectProps) {
  return (
    <label className="flex items-center gap-2">
      {label && (
        <span className="text-xs font-medium text-zinc-300">{label}</span>
      )}
      <select
        className={`h-11 rounded-xl border border-white/10 bg-black/30 px-3 text-sm font-medium text-zinc-100 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10 disabled:opacity-60 ${className}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
