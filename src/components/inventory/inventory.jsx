import { useState } from "react";
import InventoryHeader from "./inventory-components/inventory-header";
import InventoryList from "./inventory-components/inventory-list";
import InventoryDialogs from "./inventory-components/inventory-dialogs";

import { initialProducts } from "./inventory-products";

function Inventory() {
  const [products, setProducts] = useState(initialProducts);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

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

  const startIndex = (currentPage - 1) * itemsPerPage;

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

  function handleAddProduct(newProduct) {
    setProducts((currentProducts) => [...currentProducts, newProduct]);
    closeProductDialog();
  }

  function handleUpdateProduct(updatedProduct) {
    setProducts((currentProducts) =>
      currentProducts.map((product) =>
        product.id === updatedProduct.id ? updatedProduct : product,
      ),
    );

    closeProductDialog();
  }

  function handleRequestEdit(product) {
    setIsFormOpen(false);
    setProductToEdit(product);
  }

  function handleConfirmDelete() {
    if (!productToDelete) return;

    setProducts((currentProducts) =>
      currentProducts.filter((product) => product.id !== productToDelete.id),
    );

    setProductToDelete(null);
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

  return (
    <section className="dashboard-panel inventory-panel">
      <InventoryHeader
        onAddProduct={handleOpenAddProduct}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
      />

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
        totalProducts={products.length}
        onRequestEdit={handleRequestEdit}
        onRequestDelete={setProductToDelete}
        currentPage={currentPage}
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
