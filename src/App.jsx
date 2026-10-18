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

  /*Calculating the total price of items in the cart*/
  const cartTotal = cart.reduce(
    (total, product) => total + product.price * product.quantity,
    0,
  );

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
            <p>Quantity: {product.quantity}</p>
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
