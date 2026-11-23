import { cn } from "@/lib/cn";

export function Checkbox({
  label,
  checked,
  onChange,
  className,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex h-[30px] w-fit cursor-pointer items-center gap-[7px] select-none",
        className,
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="grid size-[13px] shrink-0 place-items-center rounded-[3px] border border-outline transition-colors duration-150 peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus"
      >
        <svg
          viewBox="0 0 12 12"
          className={cn(
            "size-[10px] text-white transition-opacity duration-150",
            checked ? "opacity-100" : "opacity-0",
          )}
        >
          <path
            d="m2.75 6.25 2.25 2.25 4.25-4.75"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {label}
    </label>
  );
}
