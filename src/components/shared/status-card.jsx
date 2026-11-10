export default function StatusCard({ children, className = "", ...props }) {
  return (
    <section
      className={"tw:w-full tw:min-w-0 tw:rounded-2xl tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:p-5 tw:text-center tw:text-brayo-ink tw:shadow-lg tw:sm:p-8 " + className}
      {...props}
    >
      {children}
    </section>
  );
}
