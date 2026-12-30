import type { KeyboardEvent, ReactNode } from "react";

export function Hotspot({
  label,
  pressed,
  focused,
  hit,
  outline,
  onSelect,
  onFocusChange,
  children,
}: {
  label: string;
  pressed: boolean;
  focused: boolean;
  hit: ReactNode;
  outline: ReactNode;
  onSelect: () => void;
  onFocusChange: (focused: boolean) => void;
  children?: ReactNode;
}) {
  const handleKey = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect();
    }
  };

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onSelect}
      onKeyDown={handleKey}
      onFocus={() => onFocusChange(true)}
      onBlur={() => onFocusChange(false)}
      className="cursor-pointer outline-none"
    >
      {hit}
      {children}
      {pressed && (
        <g fill="none" stroke="#0f172a" strokeWidth={3}>
          {outline}
        </g>
      )}
      {focused && (
        <g fill="none" stroke="#2563eb" strokeWidth={2} strokeDasharray="5 4">
          {outline}
        </g>
      )}
    </g>
  );
}
