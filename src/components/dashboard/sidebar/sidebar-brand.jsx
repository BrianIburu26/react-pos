import { X } from "lucide-react";

function SidebarBrand({ onClose }) {
  return (
    <div className="dashboard-brand">
      <span className="dashboard-brand-mark">CP</span>

      <div>
        <strong>Counter POS</strong>
        <small>Point of sale</small>
      </div>

      <button
        className="dashboard-sidebar-close"
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
      >
        <X size={20} aria-hidden="true" />
      </button>
    </div>
  );
}

export default SidebarBrand;
