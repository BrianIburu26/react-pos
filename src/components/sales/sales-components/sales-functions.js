import { useDraftField } from "../offline-checkout.js";
import { useState } from "react";

function useSalesFunction({
  products = [],
  services = [],
  customers = [],
  canSellProducts = true,
  canSellServices = true,
  onRecordSale,
  draftScope,
}) {
  const defaultType = canSellProducts ? "product" : "service";
  const [lineItems, setLineItems] = useDraftField(draftScope, "lines", () => [createEmptyLine()]);

  function createEmptyLine() {
    return {
      id: crypto.randomUUID(),
      type: defaultType,
      productId: "",
      serviceId: "",
      description: "",
      quantity: "1",
      unitPrice: "",
    };
  }

  function isLineItemSelected(line) {
    return line.type === "service"
      ? Boolean(line.serviceId)
      : Boolean(line.productId);
  }

  function handleAddLine() {
    setLineItems((currentLines) => {
      if (currentLines.some((line) => !isLineItemSelected(line))) {
        return currentLines;
      }

      return [...currentLines, createEmptyLine()];
    });
  }

  function handleChangeLine(lineId, field, value) {
    setLineItems((currentLines) => {
      if (field === "type") {
        return currentLines.map((line) =>
          line.id === lineId
            ? {
                ...line,
                type: value,
                productId: "",
                serviceId: "",
                unitPrice: "",
                description: "",
              }
            : line,
        );
      }

      if (field === "itemId") {
        const currentLine = currentLines.find((line) => line.id === lineId);
        if (!currentLine) return currentLines;

        const isService = currentLine.type === "service";
        const catalog = isService ? services : products;
        const selectedItem = catalog.find(
          (item) => String(item.id) === value,
        );
        const unitPrice =
          !isService && selectedItem ? String(selectedItem.sellPrice) : "";
        // Merge identical items at the same price; keep custom-priced lines apart.
        const duplicateLine =
          value && currentLine.type === "product"
            ? currentLines.find(
              (line) =>
                line.id !== lineId &&
                line.type === currentLine.type &&
                String(isService ? line.serviceId : line.productId) === value &&
                Number(line.unitPrice) === Number(unitPrice),
            )
          : null;

        if (duplicateLine) {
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
            ? {
                ...line,
                productId: isService ? "" : value,
                serviceId: isService ? value : "",
                unitPrice,
                description:
                  isService && selectedItem ? selectedItem.description : "",
              }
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

  const cart = lineItems.flatMap((line) => {
    const isService = line.type === "service";
    const catalog = isService ? services : products;
    const selectedId = isService ? line.serviceId : line.productId;
    const selectedItem = catalog.find(
      (item) => String(item.id) === String(selectedId),
    );

    if (!selectedItem) return [];

    return [
      {
        ...selectedItem,
        id: line.id,
        type: line.type,
        productId: isService ? null : selectedItem.id,
        serviceId: isService ? selectedItem.id : null,
        description: isService ? line.description : "",
        buyPrice: isService ? 0 : Number(selectedItem.buyPrice || 0),
        quantity: Number(line.quantity) || 0,
        sellPrice: Number(line.unitPrice) || 0,
      },
    ];
  });

  const cartSubtotal = cart.reduce(
    (total, item) => total + item.quantity * item.sellPrice,
    0,
  );

  const [discount, setDiscount] = useDraftField(draftScope, "discount", "");
  const cartTotal = Math.max(0, Number((cartSubtotal - Number(discount)).toFixed(2)));
  const [cashReceived, setCashReceived] = useDraftField(draftScope, "cashReceived", "");
  const [paymentMethod, setPaymentMethod] = useDraftField(draftScope, "paymentMethod", "cash");
  const [mpesaCode, setMpesaCode] = useDraftField(draftScope, "mpesaCode", "");
  const [selectedCustomerId, setSelectedCustomerId] = useDraftField(draftScope, "selectedCustomerId", "");
  const [completedSale, setCompletedSale] = useState(null);
  const [checkoutError, setCheckoutError] = useState("");
  const [isCompletingSale, setIsCompletingSale] = useState(false);

  function makeReceiptNumber() {
    const randomNumber = Math.floor(Math.random() * 10000);
    return `R-${String(randomNumber).padStart(4, "0")}`;
  }

  async function handleCompleteSale() {
    if (isCompletingSale) return;
    const hasIncompleteLine = lineItems.some(
      (line) => !isLineItemSelected(line),
    );

    if (hasIncompleteLine) {
      setCheckoutError(
        "Choose a product or service on every line, or remove the empty line.",
      );
      return;
    }

    if (cart.some((item) => item.type === "product" && !canSellProducts)) {
      setCheckoutError("This workspace is not set up to sell products.");
      return;
    }

    if (cart.some((item) => item.type === "service" && !canSellServices)) {
      setCheckoutError("This workspace is not set up to sell services.");
      return;
    }

    const invalidQuantity = lineItems.some(
      (line) =>
        !Number.isInteger(Number(line.quantity)) || Number(line.quantity) < 1,
    );

    if (invalidQuantity) {
      setCheckoutError("Enter a whole quantity of at least 1 for every line.");
      return;
    }

    const serviceWithoutDescription = lineItems.some(
      (line) =>
        line.type === "service" && !(line.description || "").trim(),
    );

    if (serviceWithoutDescription) {
      setCheckoutError("Add a short work description for each service line.");
      return;
    }

    const invalidPrice = lineItems.some(
      (line) =>
        !line.unitPrice.trim() ||
        !Number.isFinite(Number(line.unitPrice)) ||
        Number(line.unitPrice) < 0,
    );

    if (invalidPrice) {
      setCheckoutError("Enter a valid, non-negative price for every line.");
      return;
    }

    const requestedQuantities = cart
      .filter((item) => item.type === "product")
      .reduce((quantities, item) => {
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
          type: item.type,
          productId: item.type === "product" ? item.productId : null,
          serviceId: item.type === "service" ? item.serviceId : null,
          name: item.name,
          description: item.description || "",
          quantity,
          unitPrice,
          costPrice: item.type === "service" ? 0 : Number(item.buyPrice || 0),
          lineTotal: Number((unitPrice * quantity).toFixed(2)),
        };
      });

    if (saleItems.length === 0) {
      setCheckoutError("Add a product or service before completing checkout.");
      return;
    }

    const completedAt = new Date();
    const selectedCustomer = customers.find(
      (customer) => String(customer.id) === selectedCustomerId,
    );
    const subtotal = Number(saleItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
    const discountAmount = Number(discount);
    if (!Number.isFinite(discountAmount) || discountAmount < 0 || discountAmount > subtotal ||
      Number(discountAmount.toFixed(2)) !== discountAmount) {
      setCheckoutError("Enter a valid discount within the cart subtotal.");
      return;
    }
    const total = Number((subtotal - discountAmount).toFixed(2));

    const tendered = cashReceived !== "" ? Number(cashReceived) : total;
    if (!Number.isFinite(tendered) || tendered < 0 || (tendered < total && !selectedCustomer) || (tendered > total && paymentMethod !== "cash") || tendered > 9999999999.99 || Number(tendered.toFixed(2)) !== tendered) {
      setCheckoutError("Enter a valid payment. Select a customer if there is a balance, and use cash for change.");
      return;
    }

    const paymentCode = paymentMethod === "mpesa" ? mpesaCode.trim().toUpperCase() : "";
    if (paymentCode && !/^[A-Z0-9]{1,32}$/.test(paymentCode)) {
      setCheckoutError("Enter an M-Pesa transaction code using letters and numbers only.");
      return;
    }

    const sale = {
      mpesaCode: paymentCode || null,
      amountPaid: tendered,
      discount: discountAmount,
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

    setIsCompletingSale(true);
    setCheckoutError("");
    try {
      const savedSale = await onRecordSale(sale);
      if (!savedSale) return;

      if (savedSale.queued) setCheckoutError("Cash received. Sale pending sync.");
      else setCompletedSale(savedSale);
      setLineItems([createEmptyLine()]);
      setSelectedCustomerId("");
      setCashReceived("");
      setMpesaCode("");
      setDiscount("");
    } catch (error) {
      setCheckoutError(error.message);
    } finally {
      setIsCompletingSale(false);
    }
  }

  function handleCloseReceipt() {
    setCompletedSale(null);
  }

  return {
    cart,
    cartTotal,
    discount,
    setDiscount,
    cashReceived,
    setCashReceived,
    lineItems,
    paymentMethod,
    setPaymentMethod,
    mpesaCode,
    setMpesaCode,
    selectedCustomerId,
    setSelectedCustomerId,
    completedSale,
    checkoutError,
    isCompletingSale,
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
