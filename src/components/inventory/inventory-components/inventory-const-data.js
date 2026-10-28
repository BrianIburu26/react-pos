import usePosData from "../../../contexts/use-pos-data";

function useInventoryProducts() {
  const { products, addProduct, updateProduct, removeProduct } = usePosData();
  return {
    products,
    addProduct,
    updateProduct,
    removeProduct,
  };
}

export default useInventoryProducts;
