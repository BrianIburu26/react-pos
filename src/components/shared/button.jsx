import { forwardRef } from "react";

const variants = {
  primary: "tw:border-transparent tw:bg-brayo-primary tw:text-white tw:hover:brightness-90",
  neutral: "tw:border-brayo-border tw:bg-brayo-surface tw:text-brayo-ink tw:hover:bg-brayo-page",
  danger: "tw:border-transparent tw:bg-red-700 tw:text-white tw:hover:bg-red-800",
};

const Button = forwardRef(function Button({
  variant = "neutral",
  type = "button",
  className = "",
  children,
  ...props
}, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={[
        "tw:inline-flex tw:min-h-11 tw:items-center tw:justify-center tw:gap-2",
        "tw:cursor-pointer tw:rounded-lg tw:border tw:border-solid tw:px-4",
        "tw:text-sm tw:font-semibold tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2",
        "tw:disabled:cursor-not-allowed tw:disabled:opacity-60",
        variants[variant],
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </button>
  );
});

export default Button;
