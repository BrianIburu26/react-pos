import { useState } from "react";

function App() {
  const [cart, setCart] = useState(0);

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

  return (
    <main>
      <h2>Products</h2>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <h3>{product.name}</h3>
            <p>Price: ${product.price}</p>
            <p>{product.description}</p>
            <button onClick={() => setCart(cart + 1)}>Add to Cart</button>
          </li>
        ))}
      </ul>
      <p>Cart: {cart}</p>
    </main>
  );
}

export default App;
