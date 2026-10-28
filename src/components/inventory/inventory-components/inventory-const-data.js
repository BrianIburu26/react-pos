import usePosData from "../../../contexts/use-pos-data";

function useInventoryProducts() {
  const {
    products,
    businessSettings,
    addProduct,
    updateProduct,
    removeProduct,
  } = usePosData();
  return {
    products,
    businessSettings,
    addProduct,
    updateProduct,
    removeProduct,
  };
}

export default useInventoryProducts;
