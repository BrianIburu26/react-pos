import { useState } from "react";
import "./App.css";

function App() {
  const [cart, setCart] = useState([]);

  const [receiptWidth, setReceiptWidth] = useState("80mm");

  const products = [
    {
      id: 1,
      name: "Product 1",
      price: 10.99,
      description: "This is product 1",
    },
    {
      id: 2,
      name: "Product 2",
      price: 19.99,
      description: "This is product 2",
    },
    {
      id: 3,
      name: "Product 3",
      price: 5.99,
      description: "This is product 3",
    },
  ];

  /*Function to add products to the cart*/
  function addToCart(product) {
    const productAlreadyInCart = cart.find(
      (cartProduct) => cartProduct.id === product.id,
    );

    if (productAlreadyInCart) {
      const updatedCart = cart.map((cartProduct) => {
        if (cartProduct.id === product.id) {
          return {
            ...cartProduct,
            quantity: cartProduct.quantity + 1,
          };
        }

        return cartProduct;
      });

      setCart(updatedCart);
    } else {
      const newCartProduct = {
        ...product,
        quantity: 1,
      };

      setCart([...cart, newCartProduct]);
    }
  }

  /*Function to remove products from the cart*/
  function removeFromCart(productId) {
    const updatedCart = cart.filter(
      (cartProduct) => cartProduct.id !== productId,
    );
    setCart(updatedCart);
  }

  function decreaseQuantity(productId) {
    const updatedCart = cart
      .map((product) => {
        if (product.id === productId) {
          return {
            ...product,
            quantity: product.quantity - 1,
          };
        }
        return product;
      })
      .filter((product) => product.quantity > 0);

    setCart(updatedCart);
  }

  /*Calculating the total price of items in the cart*/
  const cartTotal = cart.reduce(
    (total, product) => total + product.price * product.quantity,
    0,
  );

  const [receipt, setReceipt] = useState(null);

  function handleCheckOut() {
    if (cart.length === 0) {
      alert(
        "Your cart is empty. Please add items to the cart before checking out.",
      );
      return;
    }

    const receiptNumber = `R-${String(nextReceiptNumber).padStart(4, "0")}`;

    // Proceed with checkout logic here
    setReceipt({
      customer: customerName || "Walk-in customer",
      products: [...cart],
      total: cartTotal,
      date: new Date(),
      receiptNumber,
    });

    setNextReceiptNumber((currentNumber) => currentNumber + 1);
    /*Clear the cart and customer name after checkout*/
    setCart([]);
    setCustomerName("");
  }

  const [customerName, setCustomerName] = useState("");

  function printReceipt() {
    if (!receipt) {
      alert("No receipt to print. Please checkout first.");
      return;
    }

    window.print();
  }

  const business = {
    name: "Brayo Electronics",
    phone: "+254719204530",
    email: "brianiburu2024@gmail.com",
  };

  const [nextReceiptNumber, setNextReceiptNumber] = useState(1);

  return (
    <main>
      <div className="customer-name">
        <h2>Welcome, {customerName || "Walk in Customer"}!</h2>
        <input
          type="text"
          placeholder="Enter your name"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />
      </div>

      <div className="Products">
        <h2>Products</h2>
        <ul>
          {products.map((product) => (
            <li key={product.id}>
              <h3>{product.name}</h3>
              <p>Price: Ksh {product.price.toFixed(2)}</p>
              <p>{product.description}</p>
              <button onClick={() => addToCart(product)}>Add to Cart</button>
            </li>
          ))}
        </ul>
      </div>

      {/*Display cart items*/}
      <div className="cart">
        <h2>Your cart</h2>
        <ul>
          {cart.map((product, index) => (
            <li key={index}>
              <h3>{product.name}</h3>
              <p>Price: Ksh {product.price.toFixed(2)}</p>
              <p>Quantity: {product.quantity}</p>
              <button onClick={() => removeFromCart(product.id)}>Remove</button>
              <button onClick={() => decreaseQuantity(product.id)}>
                Decrease Quantity
              </button>
              <button onClick={() => addToCart(product)}>Add Item</button>
            </li>
          ))}
        </ul>
        {/*Display total price*/}
        <p>
          <strong>Total: KSh {cartTotal.toFixed(2)}</strong>
        </p>
      </div>

      <button onClick={handleCheckOut}>Checkout</button>

      <div className="receipt">
        <label htmlFor="receipt-width">Receipt Width: </label>
        <select
          id="receipt-width"
          value={receiptWidth}
          onChange={(e) => setReceiptWidth(e.target.value)}
        >
          <option value="58mm">58 mm</option>
          <option value="80mm">80 mm</option>
        </select>

        {receipt && (
          <section
            style={{
              width: receiptWidth,
              maxWidth: "100%",
              boxSizing: "border-box",
            }}
          >
            <header className="receipt-header">
              <h2>{business.name}</h2>
              <p>{business.phone} </p>
              <p>{business.email} </p>
              <p>Receipt Number: {receipt.receiptNumber} </p>
            </header>

            <label>
              Receipt size
              <select
                value={receiptWidth}
                onChange={(e) => setReceiptWidth(e.target.value)}
              >
                <option value="58mm">58 mm</option>
                <option value="80mm">80 mm</option>
              </select>
            </label>
            <h2>Receipt</h2>
            <p>Customer: {receipt.customer}</p>

            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>

              <tbody>
                {receipt.products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.quantity}</td>
                    <td>KSh {product.price.toFixed(2)}</td>
                    <td>KSh {(product.price * product.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p>Total: KSh {receipt.total.toFixed(2)}</p>
            <p>Date of transaction: {receipt.date.toLocaleString("en-ke")} </p>

            <button onClick={printReceipt}>Print receipt</button>
          </section>
        )}
      </div>
    </main>
  );
}

export default App;
