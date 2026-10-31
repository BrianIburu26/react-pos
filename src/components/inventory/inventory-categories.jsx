import { useState } from "react";
import { FolderPlus } from "lucide-react";
import usePosData from "../../contexts/use-pos-data";
import CategoryDialog from "./inventory-components/category-dialog";
import CategoryStats from "./inventory-components/category-stats";
import CategoriesTable from "./inventory-components/categories-table";
import CategoriesToolbar from "./inventory-components/categories-toolbar";
import CategoryDeleteDialog from "./inventory-components/category-delete-dialog";
import DataExchangeTools from "../data-exchange/data-exchange-tools";
import DataImportDialog from "../data-exchange/data-import-dialog";

function InventoryCategories() {
  const {
    categories,
    products,
    addCategory,
    updateCategory,
    removeCategory,
    importWorkspaceRecords,
    businessSettings,
    dataError,
  } = usePosData();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryToEdit, setCategoryToEdit] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [isImportOpen, setIsImportOpen] = useState(false);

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

  async function handleSaveCategory(categoryDetails) {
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
      const savedCategory = await updateCategory(categoryDetails);
      if (!savedCategory) return;
      setNotice(`“${categoryDetails.name}” has been updated.`);
    } else {
      const savedCategory = await addCategory({
        id: crypto.randomUUID(),
        ...categoryDetails,
      });
      if (!savedCategory) return;
      setNotice(`“${categoryDetails.name}” has been created.`);
    }

    closeCategoryDialog();
  }

  async function handleConfirmDelete() {
    if (!categoryToDelete) return;

    const deleted = await removeCategory(categoryToDelete.id);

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

      <CategoryStats
        categoryCount={categories.length}
        categorizedProductCount={categorizedProducts}
        unassignedProductCount={uncategorizedProducts}
      />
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

      <CategoriesToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        exchangeTools={
          <DataExchangeTools
            entity="categories"
            records={categories}
            products={products}
            businessName={businessSettings.businessName}
            onImport={() => setIsImportOpen(true)}
            compact
          />
        }
      />
      {isImportOpen && (
        <DataImportDialog
          entity="categories"
          existingRecords={categories}
          dataError={dataError}
          onClose={() => setIsImportOpen(false)}
          onImport={(records) => importWorkspaceRecords("categories", records)}
        />
      )}
      <CategoriesTable
        categories={visibleCategories}
        searchTerm={searchTerm}
        countProducts={countProducts}
        onEdit={openEditDialog}
        onDelete={setCategoryToDelete}
      />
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
