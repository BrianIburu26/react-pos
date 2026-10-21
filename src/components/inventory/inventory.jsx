import { useState } from "react";

import DeleteProductDialog from "./delete-product-dialog";
import InventoryTable from "./inventory-table";
import { initialProducts } from "./inventory-products";
import ProductDialog from "./product-dialog";

function Inventory() {
  const [products, setProducts] = useState(initialProducts);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  function handleAddProduct(newProduct) {
    setProducts((currentProducts) => [...currentProducts, newProduct]);
    setIsFormOpen(false);
  }

  function handleConfirmDelete() {
    if (!productToDelete) return;

    setProducts((currentProducts) =>
      currentProducts.filter((product) => product.id !== productToDelete.id),
    );

    setProductToDelete(null);
  }

  return (
    <section className="dashboard-panel inventory-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>Products &amp; stock</h2>
          <p>Manage products, prices and stock levels.</p>
        </div>

        <button
          className="inventory-add-button"
          type="button"
          aria-expanded={isFormOpen}
          onClick={() => setIsFormOpen((isOpen) => !isOpen)}
        >
          {isFormOpen ? "Cancel" : "Add product"}
        </button>
      </div>

      {isFormOpen && (
        <ProductDialog
          onClose={() => setIsFormOpen(false)}
          onAddProduct={handleAddProduct}
        />
      )}

      <InventoryTable
        products={products}
        onRequestDelete={setProductToDelete}
      />

      {productToDelete && (
        <DeleteProductDialog
          product={productToDelete}
          onCancel={() => setProductToDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </section>
  );
}

export default Inventory;
