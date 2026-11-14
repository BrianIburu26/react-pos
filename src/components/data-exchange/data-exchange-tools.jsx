import { useState } from "react";
import { Download, FileSpreadsheet, FileText, Upload } from "lucide-react";
import { getDataExport } from "./data-exchange-config";
import { downloadExcel, downloadExcelTemplate, downloadTablePdf } from "./file-exchange";
import { importEntityDetails } from "./import-data";
import "./data-exchange.css";

function DataExchangeTools({
  entity,
  records,
  products = [],
  currencySymbol = "KSh",
  businessName = "Counter POS",
  onImport,
  compact = false,
}) {
  const [exportError, setExportError] = useState("");
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const definition = getDataExport(entity, records, { currencySymbol, products });
  const importDetails = importEntityDetails[entity];

  async function exportPdf(blankPrices = false) {
    setExportError("");
    setIsExportingPdf(true);
    try {
      if (entity === "products") {
        const { createInventoryCataloguePdf } = await import("./inventory-catalogue-pdf");
        const pdf = await createInventoryCataloguePdf({
          records, currencySymbol, businessName, blankPrices,
        });
        pdf.save(blankPrices ? "product-catalogue-blank-prices.pdf" : "product-catalogue.pdf");
        return;
      }
      await downloadTablePdf({
        ...definition,
        subtitle: `${records.length} records · exported ${new Date().toLocaleDateString()}`,
        businessName,
      });
    } catch {
      setExportError("The PDF could not be created. Please try again.");
    } finally {
      setIsExportingPdf(false);
    }
  }

  async function exportExcel() {
    setExportError("");
    try {
      await downloadExcel({
        filename: definition.filename,
        sheets: [{ name: definition.title, columns: definition.columns, rows: definition.rows }],
      });
    } catch {
      setExportError("The Excel file could not be created. Please try again.");
    }
  }

  async function downloadTemplate() {
    setExportError("");
    try {
      await downloadExcelTemplate({
        filename: importDetails.filename,
        sheetName: importDetails.sheetName,
        columns: importDetails.columns,
      });
    } catch {
      setExportError("The import template could not be created. Please try again.");
    }
  }

  return (
    <div className={`data-exchange-tools ${compact ? "compact" : ""}`}>
      {importDetails && onImport && (
        <>
          <button className="data-exchange-button import" type="button" onClick={onImport}>
            <Upload size={15} aria-hidden="true" />
            Import
          </button>
          <button className="data-exchange-button template" type="button" onClick={downloadTemplate}>
            <FileSpreadsheet size={15} aria-hidden="true" />
            Template
          </button>
        </>
      )}

      <details className="data-exchange-export">
        <summary className="data-exchange-button export">
          <Download size={15} aria-hidden="true" />
          Export
        </summary>
        <div className="data-exchange-export-menu">
          <button type="button" disabled={isExportingPdf} onClick={(event) => { void exportPdf(); event.currentTarget.closest("details")?.removeAttribute("open"); }}>
            <FileText size={15} aria-hidden="true" />
            {entity === "products" ? "Catalogue PDF with prices" : "Download PDF"}
          </button>
          {entity === "products" && (
            <button
              type="button"
              disabled={isExportingPdf}
              onClick={(event) => {
                void exportPdf(true);
                event.currentTarget.closest("details")?.removeAttribute("open");
              }}
            >
              <FileText size={15} aria-hidden="true" />
              Catalogue PDF with blank prices
            </button>
          )}
          <button type="button" onClick={(event) => { void exportExcel(); event.currentTarget.closest("details")?.removeAttribute("open"); }}>
            <FileSpreadsheet size={15} aria-hidden="true" />
            Download Excel
          </button>
        </div>
      </details>

      {isExportingPdf && <span role="status">Creating PDF...</span>}
      {exportError && <span className="data-exchange-error" role="status">{exportError}</span>}
    </div>
  );
}

export default DataExchangeTools;
