import { useState } from "react";

function ProductForm({ product, onAddProduct, onUpdateProduct }) {
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? "");
  const [buyPrice, setBuyPrice] = useState(
    product ? String(product.buyPrice ?? "") : "",
  );
  const [sellPrice, setSellPrice] = useState(
    product ? String(product.sellPrice ?? "") : "",
  );
  const [stock, setStock] = useState(
    product ? String(product.stock ?? "") : "",
  );

  function handleSubmit(event) {
    event.preventDefault();

    const id = isEditing ? product.id : Date.now();

    const productDetails = {
      id,
      name,
      category,
      sku: isEditing ? product.sku : `PRD-${id}`,
      buyPrice: Number(buyPrice),
      sellPrice: Number(sellPrice),
      stock: Number(stock),
    };

    if (isEditing) {
      onUpdateProduct(productDetails);
      return;
    }

    onAddProduct(productDetails);
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <label>
        Product name
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Phone charger"
          required
        />
      </label>

      <label>
        Category
        <input
          type="text"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          placeholder="e.g. Accessories"
          required
        />
      </label>

      <label>
        Buying price
        <input
          type="number"
          min="0"
          step="0.01"
          value={buyPrice}
          onChange={(event) => setBuyPrice(event.target.value)}
          required
        />
      </label>

      <label>
        Selling price
        <input
          type="number"
          min="0"
          step="0.01"
          value={sellPrice}
          onChange={(event) => setSellPrice(event.target.value)}
          required
        />
      </label>

      <label>
        Stock quantity
        <input
          type="number"
          min="0"
          step="1"
          value={stock}
          onChange={(event) => setStock(event.target.value)}
          required
        />
      </label>

      <button type="submit">
        {isEditing ? "Save changes" : "Add product"}
      </button>
    </form>
  );
}

export default ProductForm;
