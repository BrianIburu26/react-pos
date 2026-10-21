import ProductDialog from "../product-dialog";
import DeleteProductDialog from "../delete-product-dialog";

function InventoryDialogs({
  isFormOpen,
  productToEdit,
  productToDelete,
  onCloseProductDialog,
  onAddProduct,
  onUpdateProduct,
  onCancelDelete,
  onConfirmDelete,
}) {
  return (
    <>
      {(isFormOpen || productToEdit) && (
        <ProductDialog
          product={productToEdit}
          onClose={onCloseProductDialog}
          onAddProduct={onAddProduct}
          onUpdateProduct={onUpdateProduct}
        />
      )}

      {productToDelete && (
        <DeleteProductDialog
          product={productToDelete}
          onCancel={onCancelDelete}
          onConfirm={onConfirmDelete}
        />
      )}
    </>
  );
}
export default InventoryDialogs;
