import { FolderPlus, Package } from "lucide-react";

function CategoryStats({ categoryCount, categorizedProductCount, unassignedProductCount }) {
  return (
    <div className="category-stat-grid">
      <article className="category-stat-card">
        <span className="category-stat-icon">
          <FolderPlus size={19} aria-hidden="true" />
        </span>
        <div>
          <span>Categories</span>
          <strong>{categoryCount}</strong>
        </div>
      </article>
      <article className="category-stat-card">
        <span className="category-stat-icon category-stat-icon-products">
          <Package size={19} aria-hidden="true" />
        </span>
        <div>
          <span>Products categorized</span>
          <strong>{categorizedProductCount}</strong>
        </div>
      </article>
      <article className="category-stat-card">
        <span className="category-stat-icon category-stat-icon-unassigned">
          <Package size={19} aria-hidden="true" />
        </span>
        <div>
          <span>Products without a category</span>
          <strong>{unassignedProductCount}</strong>
        </div>
      </article>
    </div>
  );
}

export default CategoryStats;
