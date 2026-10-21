import { useState } from "react";

function ProductForm({ onAddProduct }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const [stock, setStock] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const id = Date.now();

    onAddProduct({
      id,
      name,
      category,
      sku: `PRD-${id}`,
      buyPrice: Number(buyPrice),
      sellPrice: Number(sellPrice),
      stock: Number(stock),
    });

    setName("");
    setCategory("");
    setBuyPrice("");
    setSellPrice("");
    setStock("");
  }

  return (
    <form onSubmit={handleSubmit} className="product-form">
      <label>
        Product name
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </label>

      <label>
        Category
        <input
          value={category}
          onChange={(event) => setCategory(event.target.value)}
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

      <button type="submit">Add product</button>
    </form>
  );
}

export default ProductForm;
