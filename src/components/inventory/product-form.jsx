import { useState } from "react";
import usePosData from "../../contexts/use-pos-data";

function ProductForm({ product, onAddProduct, onUpdateProduct }) {
  const { categories } = usePosData();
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

  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");

  function handleImageChange(event) {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setImageUrl(reader.result);
    };

    reader.readAsDataURL(file);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const id = isEditing ? product.id : Date.now();

    const productDetails = {
      id,
      name,
      category,
      sku: product ? product.sku : `PRD-${id}`,
      buyPrice: Number(buyPrice),
      sellPrice: Number(sellPrice),
      stock: Number(stock),
      imageUrl,
    };

    if (isEditing) {
      onUpdateProduct(productDetails);
      return;
    }

    onAddProduct(productDetails);
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <div className="product-image-picker">
        <div className="product-image-preview-frame">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={`Preview of ${name || "product"}`}
              className="product-image-preview"
            />
          ) : (
            <div className="product-image-empty">
              <span aria-hidden="true">▧</span>
              <small>Image preview</small>
            </div>
          )}
        </div>

        <div className="product-image-picker-content">
          <p className="product-image-eyebrow">PRODUCT PHOTO</p>
          <h3>Product image</h3>
          <p className="product-image-help">
            Add a clear picture to help identify this product.
          </p>

          <label className="product-image-button" htmlFor="product-image">
            {imageUrl ? "Change photo" : "Choose photo"}
          </label>

          <span className="product-image-types">JPG, PNG or WEBP</span>

          <input
            id="product-image"
            className="product-image-file"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />
        </div>
      </div>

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
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          required
        >
          <option value="">Choose a category</option>
          {categories.map((item) => (
            <option key={item.id} value={item.name}>
              {item.name}
            </option>
          ))}
          {category && !categories.some((item) => item.name === category) && (
            <option value={category}>{category}</option>
          )}
        </select>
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
