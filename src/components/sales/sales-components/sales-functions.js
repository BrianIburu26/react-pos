import { useState } from "react";
function useSalesFunction({ products, customers, onRecordSale }) {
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
    setLineItems((currentLines) => {
      const hasEmptyLine = currentLines.some((line) => !line.productId);
      if (hasEmptyLine) return currentLines;

      return [...currentLines, createEmptyLine()];
    });
  }

  function handleChangeLine(lineId, field, value) {
    setLineItems((currentLines) => {
      if (field === "productId") {
        const currentLine = currentLines.find((line) => line.id === lineId);
        const selectedProduct = products.find(
          (product) => String(product.id) === value,
        );
        const unitPrice = selectedProduct
          ? String(selectedProduct.sellPrice)
          : "";

        // Merge the same product at its regular price into an existing row.
        // Keep separate rows when one has a custom price.
        const duplicateLine = value
          ? currentLines.find(
              (line) =>
                line.id !== lineId &&
                String(line.productId) === value &&
                Number(line.unitPrice) === Number(unitPrice),
            )
          : null;

        if (duplicateLine && currentLine) {
          const combinedQuantity =
            (Number(duplicateLine.quantity) || 0) +
            (Number(currentLine.quantity) || 0);

          return currentLines
            .filter((line) => line.id !== lineId)
            .map((line) =>
              line.id === duplicateLine.id
                ? { ...line, quantity: String(combinedQuantity) }
                : line,
            );
        }

        return currentLines.map((line) =>
          line.id === lineId
            ? { ...line, productId: value, unitPrice }
            : line,
        );
      }

      return currentLines.map((line) =>
        line.id === lineId ? { ...line, [field]: value } : line,
      );
    });
  }

  function handleRemoveLine(lineId) {
    setLineItems((currentLines) =>
      currentLines.filter((line) => line.id !== lineId),
    );
  }

  // Build the selected products for the sale summary.
  const cart = lineItems.flatMap((line) => {
    const product = products.find((item) => String(item.id) === line.productId);

    if (!product) {
      return [];
    }

    return [
      {
        ...product,
        id: line.id,
        productId: product.id,
        quantity: Number(line.quantity) || 0,
        sellPrice: Number(line.unitPrice) || 0,
      },
    ];
  });

  const cartTotal = cart.reduce(
    (total, item) => total + item.quantity * item.sellPrice,
    0,
  );

  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [completedSale, setCompletedSale] = useState(null);
  const [checkoutError, setCheckoutError] = useState("");

  function makeReceiptNumber() {
    const randomNumber = Math.floor(Math.random() * 10000);

    return `R-${String(randomNumber).padStart(4, "0")}`;
  }

  function handleCompleteSale() {
    const requestedQuantities = cart.reduce((quantities, item) => {
      quantities[item.productId] =
        (quantities[item.productId] ?? 0) + item.quantity;
      return quantities;
    }, {});

    const unavailableProduct = products.find(
      (product) =>
        (requestedQuantities[product.id] ?? 0) > Number(product.stock),
    );

    if (unavailableProduct) {
      setCheckoutError(
        `Only ${unavailableProduct.stock} ${unavailableProduct.name} available in stock.`,
      );
      return;
    }

    const saleItems = cart
      .filter((item) => item.quantity > 0)
      .map((item) => {
        const unitPrice = Number(item.sellPrice);
        const quantity = Number(item.quantity);

        return {
          id: item.id,
          productId: item.productId,
          name: item.name,
          quantity,
          unitPrice,
          costPrice: Number(item.buyPrice),
          lineTotal: Number((unitPrice * quantity).toFixed(2)),
        };
      });

    if (saleItems.length === 0) {
      setCheckoutError("Add a product to the sale before completing checkout.");
      return;
    }

    const completedAt = new Date();
    const selectedCustomer = customers.find(
      (customer) => String(customer.id) === selectedCustomerId,
    );
    const total = Number(
      saleItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2),
    );

    const sale = {
      receiptNumber: makeReceiptNumber(),
      items: saleItems,
      total,
      cost: Number(
        saleItems
          .reduce((sum, item) => sum + item.costPrice * item.quantity, 0)
          .toFixed(2),
      ),
      paymentMethod,
      customerId: selectedCustomer?.id ?? null,
      customerName: selectedCustomer?.name ?? "Walk-in customer",
      date: getLocalDateKey(completedAt),
      completedAt: completedAt.toISOString(),
    };

    onRecordSale(sale);
    setCompletedSale(sale);
    setLineItems([createEmptyLine()]);
    setSelectedCustomerId("");
    setCheckoutError("");
  }

  function handleCloseReceipt() {
    setCompletedSale(null);
  }

  return {
    cart,
    cartTotal,
    lineItems,
    paymentMethod,
    setPaymentMethod,
    selectedCustomerId,
    setSelectedCustomerId,
    completedSale,
    checkoutError,
    handleAddLine,
    handleChangeLine,
    handleRemoveLine,
    handleCompleteSale,
    handleCloseReceipt,
  };
}

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default useSalesFunction;
