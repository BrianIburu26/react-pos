import { useState } from "react";

function App() {
  const [cart, setCart] = useState([]);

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

  function addToCart(product) {
    setCart([...cart, product]);
  }

  /*Calculating the total price of items in the cart*/
  const cartTotal = cart.reduce((total, product) => total + product.price, 0);

  return (
    <main>
      <h2>Products</h2>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <h3>{product.name}</h3>
            <p>Price: ${product.price}</p>
            <p>{product.description}</p>
            <button onClick={() => addToCart(product)}>Add to Cart</button>
          </li>
        ))}
      </ul>

      {/*Display cart items*/}
      <h2>Your cart</h2>
      <ul>
        {cart.map((product, index) => (
          <li key={index}>
            <h3>{product.name}</h3>
            <p>Price: ${product.price}</p>
          </li>
        ))}
      </ul>
      {/*Display total price*/}
      <p>
        <strong>Total: ${cartTotal.toFixed(2)}</strong>
      </p>
    </main>
  );
}

export default App;
