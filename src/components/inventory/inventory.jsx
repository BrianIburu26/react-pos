import { useState } from "react";
import InventoryHeader from "./inventory-components/inventory-header";
import InventoryList from "./inventory-components/inventory-list";
import InventoryDialogs from "./inventory-components/inventory-dialogs";
import useInventoryProducts from "./inventory-components/inventory-const-data";
import DataExchangeTools from "../data-exchange/data-exchange-tools";
import DataImportDialog from "../data-exchange/data-import-dialog";
import usePosData from "../../contexts/use-pos-data";

function Inventory() {
  const { products, businessSettings, addProduct, updateProduct, removeProduct, importWorkspaceRecords } =
    useInventoryProducts();
  const { dataError } = usePosData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");
  const [isImportOpen, setIsImportOpen] = useState(false);

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    const searchableText =
      `${product.name} ${product.category} ${product.sku}`.toLowerCase();

    return searchableText.includes(normalizedSearchTerm);
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / itemsPerPage),
  );

  const visiblePage = Math.min(currentPage, totalPages);
  const startIndex = (visiblePage - 1) * itemsPerPage;

  const visibleProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const emptyMessage = searchTerm
    ? "No products match your search."
    : "No products yet. Add your first product.";

  function closeProductDialog() {
    setIsFormOpen(false);
    setProductToEdit(null);
  }

  function handleRequestEdit(product) {
    setIsFormOpen(false);
    setProductToEdit(product);
  }
  function handleItemsPerPageChange(newItemsPerPage) {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  }

  function handleOpenAddProduct() {
    setProductToEdit(null);
    setIsFormOpen(true);
  }

  function handleSearchChange(value) {
    setSearchTerm(value);
    setCurrentPage(1);
  }

  async function handleAddProduct(newProduct) {
    const savedProduct = await addProduct(newProduct);
    if (!savedProduct) return;
    closeProductDialog();
  }

  async function handleUpdateProduct(updatedProduct) {
    const savedProduct = await updateProduct(updatedProduct);
    if (!savedProduct) return;
    closeProductDialog();
  }

  async function handleConfirmDelete() {
    if (!productToDelete) return;

    const removed = await removeProduct(productToDelete.id);
    if (!removed) return;
    setProductToDelete(null);
  }

  return (
    <section className="dashboard-panel inventory-panel">
      <InventoryHeader
        onAddProduct={handleOpenAddProduct}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        exchangeTools={
          <DataExchangeTools
            entity="products"
            records={products}
            businessName={businessSettings.businessName}
            currencySymbol={businessSettings.currencySymbol}
            onImport={() => setIsImportOpen(true)}
            compact
          />
        }
      />

      {isImportOpen && (
        <DataImportDialog
          entity="products"
          existingRecords={products}
          dataError={dataError}
          onClose={() => setIsImportOpen(false)}
          onImport={(records) => importWorkspaceRecords("products", records)}
        />
      )}

      <InventoryDialogs
        isFormOpen={isFormOpen}
        productToEdit={productToEdit}
        productToDelete={productToDelete}
        onCloseProductDialog={closeProductDialog}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onCancelDelete={() => setProductToDelete(null)}
        onConfirmDelete={handleConfirmDelete}
      />

      <InventoryList
        products={visibleProducts}
        currencySymbol={businessSettings.currencySymbol}
        totalProducts={filteredProducts.length}
        onRequestEdit={handleRequestEdit}
        onRequestDelete={setProductToDelete}
        currentPage={visiblePage}
        totalPages={totalPages}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={handleItemsPerPageChange}
        emptyMessage={emptyMessage}
      />
    </section>
  );
}

export default Inventory;
