import { Wrench } from "lucide-react";

function ServiceStats({ catalogCount, soldLineCount }) {
  return (
    <div className="service-stat-grid">
      <article className="service-stat-card">
        <span className="service-stat-icon">
          <Wrench size={19} aria-hidden="true" />
        </span>
        <div>
          <span>Services in catalog</span>
          <strong>{catalogCount}</strong>
        </div>
      </article>
      <article className="service-stat-card">
        <span className="service-stat-icon service-stat-icon-sales">
          <Wrench size={19} aria-hidden="true" />
        </span>
        <div>
          <span>Service lines sold</span>
          <strong>{soldLineCount}</strong>
        </div>
      </article>
    </div>
  );
}

export default ServiceStats;
