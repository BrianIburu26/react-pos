import { ChevronDown } from "lucide-react";

function ReportOverviewAccordion({ title, description, meta, children }) {
  return (
    <details className="reports-overview-accordion">
      <summary>
        <span className="reports-overview-accordion-copy">
          <strong>{title}</strong>
          <small>{description}</small>
        </span>
        <span className="reports-overview-accordion-meta">{meta}</span>
        <ChevronDown
          className="reports-overview-accordion-chevron"
          size={17}
          aria-hidden="true"
        />
      </summary>
      <div className="reports-overview-accordion-content">{children}</div>
    </details>
  );
}

export default ReportOverviewAccordion;
