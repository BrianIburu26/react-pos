import { CircleCheck, Download, Eye, Info, MessageCircle, Package, Plus, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import requestWorkspaceApi from "../../api/workspace.js";
import usePosData from "../../contexts/use-pos-data.js";

import "./whatsapp-catalogue.css";

const pilotLimit = 5;
const fields = [
  { key: "brand", label: "Brand", maxLength: 100 },
  { key: "link", label: "Public product URL", type: "url", maxLength: 2000 },
  { key: "imageLink", label: "Public image URL", type: "url", maxLength: 2000 },
];

export default function WhatsAppCatalogue() {
  const { products } = usePosData();
  const [selections, setSelections] = useState([]);
  const [productId, setProductId] = useState("");
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const availableProducts = products.filter(
    ({ id }) => !selections.some((selection) => selection.id === id),
  );

  function updateSelections(nextSelections) {
    setSelections(nextSelections);
    setPreview(null);
    setError("");
  }

  function addProduct() {
    const product = availableProducts.find(({ id }) => id === productId);
    if (!product || selections.length >= pilotLimit) return;
    updateSelections([...selections, {
      id: product.id,
      name: product.name,
      description: "",
      brand: "",
      link: "",
      imageLink: "",
      condition: "",
    }]);
    setProductId("");
  }

  async function generatePreview(event) {
    event.preventDefault();
    setBusy(true);
    setPreview(null);
    setError("");
    try {
      const result = await requestWorkspaceApi("/whatsapp-catalogue/preview", {
        method: "POST",
        body: { products: selections.map(({ name, ...selection }) => {
          void name;
          return selection;
        }) },
      });
      setPreview(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function downloadCsv() {
    const url = URL.createObjectURL(new Blob([preview.csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "whatsapp-catalogue-pilot.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function updateField(id, field, value) {
    updateSelections(selections.map((selection) =>
      selection.id === id ? { ...selection, [field]: value } : selection,
    ));
  }

  const readyCount = preview?.results.filter(({ issues }) => !issues.length).length ?? 0;
  const pilotFull = selections.length >= pilotLimit;

  return (
    <section className="settings-panel catalogue-panel" aria-labelledby="catalogue-title">
      <header className="catalogue-hero settings-heading">
        <span className="catalogue-hero-icon"><MessageCircle size={28} aria-hidden="true" /></span>
        <div>
          <p className="settings-eyebrow">Inventory integration</p>
          <h1 id="catalogue-title">WhatsApp Catalogue</h1>
          <p>Prepare a product feed using current POS selling prices and stock availability.</p>
        </div>
        <span className="catalogue-badge catalogue-badge-neutral">
          <span className="catalogue-dot" aria-hidden="true" /> Manual pilot
        </span>
      </header>

      <aside className="catalogue-note">
        <Info size={18} aria-hidden="true" />
        <div>
          <strong>Meta connection pending</strong>
          <p>Scheduled imports depend on account verification. Use public HTTPS product and image links that open without signing in.</p>
        </div>
      </aside>

      <form className="settings-form" onSubmit={generatePreview}>
        <fieldset className="settings-card catalogue-card" disabled={busy} aria-labelledby="catalogue-products">
          <div className="catalogue-card-heading">
            <div>
              <h2 id="catalogue-products">1. Choose pilot products</h2>
              <p>Select up to five inventory products and add their public details.</p>
            </div>
            <span className="catalogue-badge catalogue-badge-neutral">{selections.length} / {pilotLimit} selected</span>
          </div>
          <div className="catalogue-picker">
            <label>
              <span>Inventory product</span>
              <select value={productId} disabled={pilotFull || !availableProducts.length}
                onChange={(event) => setProductId(event.target.value)}>
                <option value="">{pilotFull ? "Pilot limit reached" : "Select a product"}</option>
                {availableProducts.map(({ id, name, sku }) => (
                  <option key={id} value={id}>{sku ? name + " (" + sku + ")" : name}</option>
                ))}
              </select>
            </label>
            <button className="catalogue-button catalogue-button-secondary" type="button" onClick={addProduct}
              disabled={!productId || pilotFull}>
              <Plus size={17} aria-hidden="true" /> Add product
            </button>
          </div>
          {!selections.length && (
            <div className="catalogue-empty">
              <Package size={23} aria-hidden="true" />
              <strong>{products.length ? "No products selected yet" : "No inventory products available"}</strong>
              <p>{products.length ? "Choose a product above to start your pilot." : "Add a product to inventory to start your pilot."}</p>
            </div>
          )}
        </fieldset>

        {selections.map((selection, index) => (
          <fieldset key={selection.id} className="settings-card catalogue-card" disabled={busy}
            aria-labelledby={"catalogue-product-" + selection.id}>
            <div className="catalogue-card-heading">
              <div>
                <p className="catalogue-kicker">Product {index + 1}</p>
                <h2 id={"catalogue-product-" + selection.id}>{selection.name}</h2>
              </div>
              <button type="button" className="catalogue-button catalogue-button-secondary"
                aria-label={"Remove " + selection.name + " from pilot"}
                onClick={() => updateSelections(selections.filter(({ id }) => id !== selection.id))}>
                <Trash2 size={16} aria-hidden="true" /> Remove
              </button>
            </div>
            <div className="catalogue-fields">
              <label className="catalogue-description">
                <span>Public description</span>
                <textarea rows={3} maxLength={9999} value={selection.description}
                  onChange={(event) => updateField(selection.id, "description", event.target.value)} />
              </label>
              {fields.map(({ key, label, type, maxLength }) => (
                <label key={key}>
                  <span>{label}</span>
                  <input type={type ?? "text"} maxLength={maxLength} value={selection[key]}
                    onChange={(event) => updateField(selection.id, key, event.target.value)} />
                </label>
              ))}
              <label>
                <span>Condition</span>
                <select value={selection.condition}
                  onChange={(event) => updateField(selection.id, "condition", event.target.value)}>
                  <option value="">Select condition</option>
                  <option value="new">New</option>
                  <option value="refurbished">Refurbished</option>
                  <option value="used">Used</option>
                </select>
              </label>
            </div>
          </fieldset>
        ))}

        <div className="settings-card catalogue-card catalogue-review">
          <div>
            <h2>2. Review the feed</h2>
            <p>Check product details and availability before downloading the CSV.</p>
          </div>
          <button className="catalogue-button catalogue-button-primary" disabled={busy || !selections.length}>
            <Eye size={17} aria-hidden="true" /> {busy ? "Checking products…" : "Generate preview"}
          </button>
        </div>
      </form>

      {error && <p className="catalogue-note catalogue-warning" role="alert"><TriangleAlert size={18} aria-hidden="true" />{error}</p>}
      {preview && (
        <section className="settings-card catalogue-card catalogue-preview" aria-label="Feed preview" aria-live="polite">
          <div className="catalogue-card-heading">
            <div>
              <h2>Feed preview</h2>
              <p>{readyCount} of {preview.results.length} products ready to export.</p>
            </div>
            {preview.csv && (
              <button className="catalogue-button catalogue-button-primary" type="button" onClick={downloadCsv}>
                <Download size={17} aria-hidden="true" /> Download CSV
              </button>
            )}
          </div>
          {preview.results.map(({ id, row, issues }) => (
            <article key={id} className="catalogue-result">
              <div className="catalogue-card-heading">
                <h3>{row?.title || selections.find((selection) => selection.id === id)?.name}</h3>
                {issues.length ? (
                  <span className="catalogue-badge catalogue-warning"><TriangleAlert size={14} aria-hidden="true" /> Needs attention</span>
                ) : (
                  <span className="catalogue-badge catalogue-badge-ready"><CircleCheck size={14} aria-hidden="true" /> Ready</span>
                )}
              </div>
              {issues.length ? (
                <ul className="catalogue-issues">{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>
              ) : (
                <dl className="catalogue-details">
                  <div><dt>Selling price</dt><dd>{row.price}</dd></div>
                  <div><dt>Availability</dt><dd>{row.availability}</dd></div>
                  <div><dt>Brand and condition</dt><dd>{row.brand} · {row.condition}</dd></div>
                  <div><dt>Retailer ID</dt><dd>{row.id}</dd></div>
                  <div className="catalogue-description"><dt>Description</dt><dd>{row.description}</dd></div>
                  <div><dt>Product URL</dt><dd>{row.link}</dd></div>
                  <div><dt>Image URL</dt><dd>{row.image_link}</dd></div>
                </dl>
              )}
            </article>
          ))}
        </section>
      )}
    </section>
  );
}

