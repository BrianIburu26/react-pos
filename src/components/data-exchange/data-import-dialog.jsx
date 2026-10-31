import { useMemo, useState } from "react";
import { FileUp, LoaderCircle, TriangleAlert, X } from "lucide-react";
import { importEntityDetails, prepareImportRows, readImportFile } from "./import-data";
import "./data-exchange.css";

const previewFields = {
  products: ["name", "category", "sku", "sellPrice", "stock", "imageUrl"],
  services: ["name", "description"],
  categories: ["name", "description"],
  customers: ["name", "phone", "email"],
  expenses: ["date", "category", "description", "amount"],
};

const fieldLabels = {
  name: "Name",
  category: "Category",
  sku: "SKU",
  sellPrice: "Selling price",
  stock: "Stock",
  description: "Description",
  phone: "Phone",
  email: "Email",
  date: "Date",
  amount: "Amount",
  imageUrl: "Image URL",
};

function DataImportDialog({ entity, existingRecords, onClose, onImport, dataError = "" }) {
  const details = importEntityDetails[entity];
  const [entries, setEntries] = useState([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [isReading, setIsReading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState("");

  const counts = useMemo(() => ({
    ready: entries.filter((entry) => entry.status === "ready").length,
    duplicate: entries.filter((entry) => entry.status === "duplicate").length,
    invalid: entries.filter((entry) => entry.status === "invalid").length,
  }), [entries]);

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const fileInput = event.target;
    setFileName(file.name);
    setError("");
    setEntries([]);
    setResult(null);
    setIsReading(true);
    try {
      const sourceRows = await readImportFile(file);
      setEntries(prepareImportRows(entity, sourceRows, existingRecords));
    } catch (fileError) {
      setError(fileError.message || "We could not read that file.");
    } finally {
      setIsReading(false);
      fileInput.value = "";
    }
  }

  async function handleImport() {
    const rows = entries.filter((entry) => entry.status === "ready");
    if (!rows.length) return;
    setError("");
    setProgress("Saving rows to this workspace…");
    setIsImporting(true);
    try {
      const response = await onImport(rows.map((entry) => ({ ...entry.data, _sourceRow: entry.sourceRow })));
      if (!response) {
        setError(dataError || "The import could not be saved. Correct any reported issue and try again.");
        return;
      }
      setResult({ imported: response.imported ?? rows.length, skipped: response.skipped ?? 0 });
    } catch (importError) {
      setError(importError.message || "The import could not be saved.");
    } finally {
      setProgress("");
      setIsImporting(false);
    }
  }

  if (!details) return null;

  return (
    <div className="data-import-backdrop" role="presentation" onClick={isImporting ? undefined : onClose}>
      <section
        className="data-import-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-import-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="data-import-header">
          <div className="data-import-icon"><FileUp size={20} aria-hidden="true" /></div>
          <div>
            <p>DATA IMPORT</p>
            <h2 id="data-import-title">Import {details.title.toLowerCase()}</h2>
            <span>Upload a CSV or Excel file, review the rows, then confirm.</span>
          </div>
          <button className="data-import-close" type="button" aria-label="Close import dialog" onClick={onClose} disabled={isImporting}>
            <X size={19} aria-hidden="true" />
          </button>
        </header>

        <div className="data-import-content">
          <label className="data-import-file-picker">
            <span>Choose file</span>
            <strong>{fileName || "CSV or Excel workbook (.csv, .xlsx)"}</strong>
            <input type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={handleFileChange} disabled={isReading || isImporting} />
          </label>
          <p className="data-import-help">
            Use the template for the correct column names. Up to 500 rows and 10 MB per file. Product photos can be supplied as HTTPS image URLs.
          </p>

          {isReading && <p className="data-import-progress"><LoaderCircle className="data-import-spin" size={17} /> Reading the file…</p>}

          {entries.length > 0 && (
            <>
              <div className="data-import-counts" aria-live="polite">
                <span className="ready">{counts.ready} ready</span>
                <span className="duplicate">{counts.duplicate} duplicate</span>
                <span className="invalid">{counts.invalid} needs fixing</span>
              </div>
              <div className="data-import-preview-wrap">
                <table className="data-import-preview">
                  <thead>
                    <tr>
                      <th>Row</th>
                      {previewFields[entity].map((field) => <th key={field}>{fieldLabels[field]}</th>)}
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.slice(0, 30).map((entry) => (
                      <tr key={entry.sourceRow}>
                        <td>{entry.sourceRow}</td>
                        {previewFields[entity].map((field) => (
                        <td key={field} title={String(entry.data[field] ?? "")}>
                            {field === "imageUrl" && entry.data[field] ? (
                              /^https:\/\//i.test(entry.data[field]) ? (
                                <a href={entry.data[field]} target="_blank" rel="noreferrer">View photo</a>
                              ) : "Invalid image URL"
                            ) : String(entry.data[field] ?? "") || "—"}
                          </td>
                        ))}
                        <td>
                          <span className={`data-import-status ${entry.status}`}>{entry.status}</span>
                          {entry.status !== "ready" && <small>{entry.issue}</small>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {entries.length > 30 && <p className="data-import-more">Previewing 30 of {entries.length} rows. All valid rows will be imported.</p>}
              </div>
            </>
          )}

          {error && <p className="data-import-error" role="alert"><TriangleAlert size={17} />{error}</p>}
          {progress && <p className="data-import-progress" role="status">{progress}</p>}
          {result && (
            <p className="data-import-result" role="status">
              Imported {result.imported} {details.title.toLowerCase()}.
              {result.skipped > 0 ? ` Skipped ${result.skipped} duplicate records.` : ""}
            </p>
          )}
        </div>

        <footer className="data-import-footer">
          <button className="data-import-cancel" type="button" onClick={onClose} disabled={isImporting}>Close</button>
          {!result && (
            <button className="data-import-submit" type="button" onClick={handleImport} disabled={isImporting || isReading || counts.ready === 0}>
              {isImporting ? <><LoaderCircle className="data-import-spin" size={16} /> Importing…</> : `Import ${counts.ready} ${counts.ready === 1 ? "row" : "rows"}`}
            </button>
          )}
        </footer>
      </section>
    </div>
  );
}

export default DataImportDialog;
