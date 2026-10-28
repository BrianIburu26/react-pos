import { Download, FileSpreadsheet } from "lucide-react";

const viewOptions = [
  { value: "graph", label: "Graph" },
  { value: "excel", label: "Excel" },
  { value: "pdf", label: "PDF" },
];

function ReportsActions({ view, onViewChange, onDownloadExcel, onDownloadPdf }) {
  return (
    <div className="reports-actions-row">
      <div className="reports-view-tabs" role="tablist" aria-label="Report view">
        {viewOptions.map((option) => (
          <button
            id={"reports-tab-" + option.value}
            role="tab"
            aria-selected={view === option.value}
            aria-controls="reports-view-panel"
            className={view === option.value ? "active" : ""}
            key={option.value}
            type="button"
            onClick={() => onViewChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="reports-download-actions">
        <button
          className="reports-download-excel"
          type="button"
          onClick={onDownloadExcel}
        >
          <FileSpreadsheet size={16} aria-hidden="true" />
          Download Excel
        </button>
        <button
          className="reports-download-pdf"
          type="button"
          onClick={onDownloadPdf}
        >
          <Download size={16} aria-hidden="true" />
          Download PDF
        </button>
      </div>
    </div>
  );
}

export default ReportsActions;
