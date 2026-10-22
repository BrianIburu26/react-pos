import { useState } from "react";
function SalesFunction({ initialProducts }) {
  const [lineItems, setLineItems] = useState(() => [createEmptyLine()]);

  function createEmptyLine() {
    return {
      id: crypto.randomUUID(),
      productId: "",
      quantity: "1",
      unitPrice: "",
    };
  }

  function handleAddLine() {
    setLineItems((currentLines) => [...currentLines, createEmptyLine()]);
  }

  function handleChangeLine(lineId, field, value) {
    setLineItems((currentLines) =>
      currentLines.map((line) => {
        if (line.id !== lineId) {
          return line;
        }

        // When a product is selected, fill in its usual selling price.
        if (field === "productId") {
          const selectedProduct = initialProducts.find(
            (product) => String(product.id) === value,
          );

          return {
            ...line,
            productId: value,
            unitPrice: selectedProduct ? String(selectedProduct.sellPrice) : "",
          };
        }

        return {
          ...line,
          [field]: value,
        };
      }),
    );
  }

  function handleRemoveLine(lineId) {
    setLineItems((currentLines) =>
      currentLines.filter((line) => line.id !== lineId),
    );
  }

  // Build the selected products for the sale summary.
  const cart = lineItems.flatMap((line) => {
    const product = initialProducts.find(
      (item) => String(item.id) === line.productId,
    );

    if (!product) {
      return [];
    }

    return [
      {
        ...product,
        id: line.id,
        quantity: Number(line.quantity) || 0,
        sellPrice: Number(line.unitPrice) || 0,
      },
    ];
  });

  const cartTotal = cart.reduce(
    (total, item) => total + item.quantity * item.sellPrice,
    0,
  );

  return {
    cart,
    cartTotal,
    createEmptyLine,
    handleAddLine,
    handleChangeLine,
    handleRemoveLine,
    lineItems,
  };
}

export default SalesFunction;
