import { useId, useRef, useState } from "react";
import { Check, Moon, Sun } from "lucide-react";

const options = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
];

export default function ThemeSwitcher({ theme, onThemeChange, className = "" }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const trigger = useRef(null);
  const active = options.find(({ value }) => value === theme) ?? options[0];

  function closeMenu() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div
      className={"tw:relative tw:shrink-0 " + className}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          closeMenu();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="tw:grid tw:size-[42px] tw:cursor-pointer tw:place-items-center tw:rounded-xl tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:p-0 tw:text-brayo-ink tw:hover:bg-brayo-page tw:aria-expanded:border-[var(--pos-teal)] tw:aria-expanded:text-[var(--pos-teal)] tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-brayo-ink"
        aria-label={`Current theme: ${active.label}. Choose a theme`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((previous) => !previous)}
      >
        <active.Icon size={19} aria-hidden="true" />
      </button>

      {open && (
        <div
          id={menuId}
          role="group"
          aria-label="Choose theme"
          className="tw:absolute tw:end-0 tw:top-full tw:z-50 tw:mt-2 tw:grid tw:w-[164px] tw:gap-1 tw:rounded-xl tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:p-1.5 tw:shadow-[0_12px_30px_rgb(16_30_48_/_20%)]"
        >
          {options.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={active.value === value}
              className="tw:flex tw:min-h-10 tw:w-full tw:cursor-pointer tw:items-center tw:gap-2 tw:rounded-lg tw:border-0 tw:bg-transparent tw:px-2.5 tw:text-sm tw:text-brayo-ink tw:hover:bg-brayo-page tw:focus-visible:outline-2 tw:aria-pressed:bg-brayo-page tw:aria-pressed:font-semibold tw:aria-pressed:text-[var(--pos-teal)]"
              onClick={() => {
                onThemeChange?.(value);
                closeMenu();
              }}
            >
              <Icon size={17} aria-hidden="true" />
              {label}
              {active.value === value && <Check size={16} className="tw:ms-auto" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
