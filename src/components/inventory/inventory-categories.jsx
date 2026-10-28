import { useState } from "react";
import { FolderPlus, Package, Pencil, Search, Trash2 } from "lucide-react";
import usePosData from "../../contexts/use-pos-data";
import CategoryDialog from "./inventory-components/category-dialog";
import CategoryDeleteDialog from "./inventory-components/category-delete-dialog";

function InventoryCategories() {
  const {
    categories,
    products,
    addCategory,
    updateCategory,
    removeCategory,
  } = usePosData();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryToEdit, setCategoryToEdit] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const visibleCategories = categories.filter((category) =>
    `${category.name} ${category.description}`
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase()),
  );

  function countProducts(category) {
    return products.filter((product) => product.category === category.name)
      .length;
  }

  function openCreateDialog() {
    setCategoryToEdit(null);
    setFormError("");
    setIsFormOpen(true);
  }

  function openEditDialog(category) {
    setCategoryToEdit(category);
    setFormError("");
    setIsFormOpen(true);
  }

  function closeCategoryDialog() {
    setIsFormOpen(false);
    setCategoryToEdit(null);
    setFormError("");
  }

  function handleSaveCategory(categoryDetails) {
    const normalizedName = categoryDetails.name.toLowerCase();
    const duplicate = categories.find(
      (category) =>
        category.id !== categoryDetails.id &&
        category.name.trim().toLowerCase() === normalizedName,
    );

    if (duplicate) {
      setFormError("A category with this name already exists.");
      return;
    }

    if (categoryToEdit) {
      updateCategory(categoryDetails);
      setNotice(`“${categoryDetails.name}” has been updated.`);
    } else {
      addCategory({
        id: crypto.randomUUID(),
        ...categoryDetails,
      });
      setNotice(`“${categoryDetails.name}” has been created.`);
    }

    closeCategoryDialog();
  }

  function handleConfirmDelete() {
    if (!categoryToDelete) return;

    const deleted = removeCategory(categoryToDelete.id);

    if (!deleted) {
      setNotice(
        "This category is still assigned to products. Move them first, then try again.",
      );
    } else {
      setNotice(`“${categoryToDelete.name}” has been deleted.`);
    }

    setCategoryToDelete(null);
  }

  const categorizedProducts = products.filter((product) =>
    categories.some((category) => category.name === product.category),
  ).length;
  const uncategorizedProducts = products.length - categorizedProducts;

  return (
    <section className="dashboard-panel categories-panel">
      <header className="categories-header">
        <div>
          <p className="categories-eyebrow">INVENTORY ORGANIZATION</p>
          <h2>Categories</h2>
          <p className="categories-description">
            Group products into clear, easy-to-manage sections.
          </p>
        </div>

        <button
          className="inventory-add-button categories-add-button"
          type="button"
          onClick={openCreateDialog}
        >
          <FolderPlus size={17} aria-hidden="true" />
          Add category
        </button>
      </header>

      <div className="category-stat-grid">
        <article className="category-stat-card">
          <span className="category-stat-icon">
            <FolderPlus size={19} aria-hidden="true" />
          </span>
          <div>
            <span>Categories</span>
            <strong>{categories.length}</strong>
          </div>
        </article>

        <article className="category-stat-card">
          <span className="category-stat-icon category-stat-icon-products">
            <Package size={19} aria-hidden="true" />
          </span>
          <div>
            <span>Products categorized</span>
            <strong>{categorizedProducts}</strong>
          </div>
        </article>

        <article className="category-stat-card">
          <span className="category-stat-icon category-stat-icon-unassigned">
            <Package size={19} aria-hidden="true" />
          </span>
          <div>
            <span>Products without a category</span>
            <strong>{uncategorizedProducts}</strong>
          </div>
        </article>
      </div>

      {notice && (
        <p className="category-notice" role="status">
          {notice}
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setNotice("")}
          >
            ×
          </button>
        </p>
      )}

      <div className="categories-toolbar">
        <label className="categories-search">
          <Search size={18} aria-hidden="true" />
          <span className="visually-hidden">Search categories</span>
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search categories"
          />
        </label>

        <p>
          Categories assigned to products must be cleared before deletion.
        </p>
      </div>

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
            {visibleCategories.length === 0 ? (
              <tr>
                <td className="categories-empty-cell" colSpan="4">
                  {searchTerm
                    ? "No categories match your search."
                    : "No categories yet. Create your first category."}
                </td>
              </tr>
            ) : (
              visibleCategories.map((category) => {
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
                        {productCount}{" "}
                        {productCount === 1 ? "product" : "products"}
                      </span>
                    </td>
                    <td>
                      <div className="category-row-actions">
                        <button
                          className="category-edit-button"
                          type="button"
                          onClick={() => openEditDialog(category)}
                          aria-label={`Edit ${category.name}`}
                        >
                          <Pencil size={15} aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          className="category-delete-button"
                          type="button"
                          onClick={() => setCategoryToDelete(category)}
                          disabled={productCount > 0}
                          title={
                            productCount > 0
                              ? "Move products to another category before deleting."
                              : `Delete ${category.name}`
                          }
                          aria-label={`Delete ${category.name}`}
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

      {isFormOpen && (
        <CategoryDialog
          key={categoryToEdit?.id ?? "new-category"}
          category={categoryToEdit}
          error={formError}
          onClose={closeCategoryDialog}
          onSave={handleSaveCategory}
        />
      )}

      {categoryToDelete && (
        <CategoryDeleteDialog
          category={categoryToDelete}
          productCount={countProducts(categoryToDelete)}
          onCancel={() => setCategoryToDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </section>
  );
}

export default InventoryCategories;