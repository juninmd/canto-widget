import type { ReactNode } from "react";

export type SegmentedOption<T extends string> = {
  value: T;
  content: ReactNode;
  ariaLabel: string;
  title?: string;
  className?: string;
};

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
};

/** Shared flat segmented control: underline tabs with aria-pressed buttons, same language as SubTabs. */
export default function SegmentedControl<T extends string>({ label, value, options, onChange, className = "" }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={`canto-segmented shrink-0 ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          aria-label={option.ariaLabel}
          title={option.title ?? option.ariaLabel}
          onClick={() => onChange(option.value)}
          className={`canto-hit ${option.className ?? ""}`}
        >
          {option.content}
        </button>
      ))}
    </div>
  );
}
