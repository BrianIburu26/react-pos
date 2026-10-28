import { Package, Pencil, Trash2 } from "lucide-react";

function CategoriesTable({
  categories,
  searchTerm,
  countProducts,
  onEdit,
  onDelete,
}) {
  return (
    <div className="categories-table-wrap">
      <table className="categories-table">
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Description</th>
            <th scope="col">Products</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.length === 0 ? (
            <tr>
              <td className="categories-empty-cell" colSpan="4">
                {searchTerm
                  ? "No categories match your search."
                  : "No categories yet. Create your first category."}
              </td>
            </tr>
          ) : (
            categories.map((category) => {
              const productCount = countProducts(category);
              return (
                <tr key={category.id}>
                  <td>
                    <div className="category-name-cell">
                      <span className="category-name-icon">
                        <Package size={17} aria-hidden="true" />
                      </span>
                      <strong>{category.name}</strong>
                    </div>
                  </td>
                  <td className="category-description-cell">
                    {category.description || "No description"}
                  </td>
                  <td>
                    <span className="category-product-count">
                      {productCount} {productCount === 1 ? "product" : "products"}
                    </span>
                  </td>
                  <td>
                    <div className="category-row-actions">
                      <button
                        className="category-edit-button"
                        type="button"
                        onClick={() => onEdit(category)}
                        aria-label={"Edit " + category.name}
                      >
                        <Pencil size={15} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        className="category-delete-button"
                        type="button"
                        onClick={() => onDelete(category)}
                        disabled={productCount > 0}
                        title={
                          productCount > 0
                            ? "Move products to another category before deleting."
                            : "Delete " + category.name
                        }
                        aria-label={"Delete " + category.name}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export default CategoriesTable;
