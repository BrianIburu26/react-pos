import { useState } from "react";
import { initialProducts } from "../inventory-products";

function useInventoryProducts() {
  const [products, setProducts] = useState(initialProducts);

  function addProduct(newProduct) {
    setProducts((currentProducts) => [...currentProducts, newProduct]);
  }

  function updateProduct(updatedProduct) {
    setProducts((currentProducts) =>
      currentProducts.map((product) =>
        product.id === updatedProduct.id ? updatedProduct : product,
      ),
    );
  }

  function removeProduct(productId) {
    setProducts((currentProducts) =>
      currentProducts.filter((product) => product.id !== productId),
    );
  }

  return {
    products,
    addProduct,
    updateProduct,
    removeProduct,
  };
}

export default useInventoryProducts;
