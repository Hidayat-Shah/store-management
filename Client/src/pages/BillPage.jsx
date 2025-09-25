import React, { useState, useEffect } from "react";
import axios from "axios";

const BillPage = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [missingName, setMissingName] = useState("");
  const [missingPrice, setMissingPrice] = useState("");
  const [loading, setLoading] = useState(true);     // for products
const [submitting, setSubmitting] = useState(false); // for generating bill

const API_URL = import.meta.env.VITE_API_URL;
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true); // ✅ start spinner
      const { data } = await axios.get(`${API_URL}/api/products`);
      if (data.success) setProducts(data.products);
    } catch (err) {
      console.error("Failed to fetch products", err);
    } finally {
      setLoading(false); // ✅ stop spinner
    }
  };
  

  // --- Helpers ---
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price") return a.price - b.price;
    if (sortBy === "stock") return a.stock - b.stock;
    if (sortBy === "expiry")
      return new Date(a.expiryDate) - new Date(b.expiryDate);
    return 0;
  });

  const getSubtotal = () =>
    cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const getTotal = () => Number((getSubtotal() - discount + tax).toFixed(2));


  const isExpiringSoon = (date) => {
    if (!date) return false;
    const today = new Date();
    const exp = new Date(date);
    const diff = (exp - today) / (1000 * 60 * 60 * 24);
    return diff <= 30 && diff > 0;
  };

  // --- Cart management ---
  const addToCart = (product) => {
    if (product.stock === 0)
      return alert("Out of stock! Use 'Add Missing Product' instead.");

    const existing = cart.find((item) => item.product._id === product._id);
    if (existing) {
      if (existing.quantity >= product.stock)
        return alert("Stock limit reached!");
      setCart(
        cart.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const addMissingProduct = () => {
    if (!missingName || !missingPrice)
      return alert("Enter missing product name and price");

    setCart([
      ...cart,
      {
        product: { _id: Date.now().toString(), name: missingName, price: +missingPrice },
        quantity: 1,
        external: true,
      },
    ]);
    setMissingName("");
    setMissingPrice("");
  };

  const incrementQuantity = (id) =>
    setCart(
      cart.map((item) =>
        item.product._id === id
          ? {
              ...item,
              quantity:
                item.product.stock && !item.external
                  ? Math.min(item.quantity + 1, item.product.stock)
                  : item.quantity + 1,
            }
          : item
      )
    );

  const decrementQuantity = (id) =>
    setCart(
      cart
        .map((item) =>
          item.product._id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );

  const removeItem = (id) =>
    setCart(cart.filter((item) => item.product._id !== id));

  const clearCart = () => {
    setCart([]);
    setCustomer("");
    setDiscount(0);
    setTax(0);
  };

  // --- Submit Order ---
  const handleSubmit = async () => {
    if (!customer) return alert("Enter customer name");
  
    const order = {
      customer,
      products: cart
        .filter((c) => !c.external)
        .map((c) => ({
          product: c.product._id,
          quantity: c.quantity,
        })),
      discount,
      tax,
      totalAmount: getTotal(),
    };
  
    try {
      setSubmitting(true); // ✅ show spinner start
  
      if (order.products.length > 0) {
        await axios.post(`${API_URL}/api/orders`, order);
      }
  
      const externalProducts = cart.filter((c) => c.external);
      for (let ext of externalProducts) {
        await axios.post(`${API_URL}/api/external-purchases`, {
          medicineName: ext.product.name,
          price: ext.product.price,
          customerName: customer,
        });
      }
  
      setProducts((prev) =>
        prev.map((p) => {
          const cartItem = cart.find(
            (c) => c.product._id === p._id && !c.external
          );
          return cartItem ? { ...p, stock: p.stock - cartItem.quantity } : p;
        })
      );
  
      alert("Bill created successfully");
      clearCart();
    } catch (err) {
      console.error("Order Error:", err.response?.data || err.message);
      alert("Failed to create bill");
    } finally {
      setSubmitting(false); // ✅ hide spinner end
    }
  };
  
  
  // --- Print Bill ---
  const printBill = () => {
    if (cart.length === 0) return alert("Cart is empty!");

    let billContent = `
      <div style="text-align:center; font-family: Arial, sans-serif;">
        <h2>Zubair Medical Store</h2>
        <p>123 Main Street, Batkhila | Phone: +92 300 1234567</p>
        <p>Customer: ${customer}</p>
        <table style="width:100%; border-collapse: collapse; margin-top:20px;">
          <thead>
            <tr>
              <th style="border-bottom:1px solid #ccc; text-align:left;">Product</th>
              <th style="border-bottom:1px solid #ccc; text-align:right;">Qty</th>
              <th style="border-bottom:1px solid #ccc; text-align:right;">Price</th>
              <th style="border-bottom:1px solid #ccc; text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>
    `;

    cart.forEach((item) => {
      billContent += `
        <tr>
          <td>${item.product.name}</td>
          <td style="text-align:right;">${item.quantity}</td>
          <td style="text-align:right;">${item.product.price.toFixed(2)}</td>
          <td style="text-align:right;">${(
            item.product.price * item.quantity
          ).toFixed(2)}</td>
        </tr>
      `;
    });
    billContent += `
    </tbody>
  </table>
  <div style="margin-top:15px; font-size:14px;">
    <p style="text-align:right; margin:4px 0;">Subtotal: <strong>PKR ${getSubtotal().toFixed(2)}</strong></p>
    <p style="text-align:right; margin:4px 0;">Discount: <strong>PKR ${discount.toFixed(2)}</strong></p>
    <p style="text-align:right; margin:4px 0;">Tax: <strong>PKR ${tax.toFixed(2)}</strong></p>
    <hr style="border:0; border-top:1px solid #ccc; margin:8px 0;" />
    <h3 style="text-align:right; margin:6px 0;">Total: PKR ${getTotal()}</h3>
  </div>
  <p style="text-align:center; margin-top:25px; font-size:13px;">
    Thank you for your purchase!<br/>
    Visit Again 😊
  </p>
</div>
`;


    const win = window.open("", "PRINT", "height=700,width=700");
    win.document.write(billContent);
    win.document.close();
    win.print();
  };

  // --- Render ---
  return (
    <div className="container mt-4">
      <h2>Products</h2>
<div className="d-flex mb-3">
  <input
    type="text"
    className="form-control me-2"
    placeholder="Search products..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />
  <select
    className="form-select"
    value={sortBy}
    onChange={(e) => setSortBy(e.target.value)}
  >
    <option value="">Sort By</option>
    <option value="price">Price</option>
    <option value="stock">Stock</option>
    <option value="expiry">Expiry Date</option>
  </select>
</div>

{loading ? (
  <div className="d-flex justify-content-center my-5">
    <div className="spinner-border text-primary" role="status">
      <span className="visually-hidden">Loading products...</span>
    </div>
  </div>
) : (
  <div className="row">
    {sortedProducts.map((p) => (
      <div className="col-md-3 mb-3" key={p._id}>
        <div
          className={`card p-3 h-100 ${
            p.stock === 0 ? "bg-light" : p.stock <= 5 ? "bg-warning" : ""
          }`}
        >
          <h5>{p.name}</h5>
          <p>Price: {p.price}</p>
          <p>Stock: {p.stock}</p>
          <p>
            Expiry:{" "}
            {p.expiryDate
              ? new Date(p.expiryDate).toLocaleDateString("en-GB")
              : "N/A"}
          </p>
          {isExpiringSoon(p.expiryDate) && (
            <span className="badge bg-danger mb-2">Expiring Soon</span>
          )}
          {p.stock === 0 ? (
            <span className="badge bg-danger">Out of Stock</span>
          ) : (
            <button
              className="btn btn-sm btn-primary mt-1"
              onClick={() => addToCart(p)}
            >
              Add to Cart
            </button>
          )}
        </div>
      </div>
    ))}
  </div>
)}

      {/* Missing product */}
      <div className="mt-3">
        <h5>Add Missing Product (External)</h5>
        <div className="d-flex gap-2">
          <input
            type="text"
            placeholder="Product Name"
            className="form-control"
            value={missingName}
            onChange={(e) => setMissingName(e.target.value)}
          />
          <input
            type="number"
            placeholder="Price"
            className="form-control"
            value={missingPrice}
            onChange={(e) => setMissingPrice(e.target.value)}
          />
          <button className="btn btn-info" onClick={addMissingProduct}>
            Add
          </button>
        </div>
      </div>

      {/* Bill Section */}
      <h2 className="mt-4">Bill</h2>
      <div className="card p-3">
        <div className="mb-3">
          <label>Customer Name</label>
          <input
            type="text"
            className="form-control"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
          />
        </div>

        {cart.length === 0 ? (
          <p>No products added</p>
        ) : (
          <>
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => (
                  <tr key={item.product._id}>
                    <td>{item.product.name}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        <button
                          className="btn btn-sm btn-secondary me-1"
                          onClick={() => decrementQuantity(item.product._id)}
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          min="1"
                          className="form-control text-center"
                          style={{ width: "60px" }}
                          onChange={(e) => {
                            const val = Math.max(1, +e.target.value);
                            setCart(
                              cart.map((c) =>
                                c.product._id === item.product._id
                                  ? { ...c, quantity: val }
                                  : c
                              )
                            );
                          }}
                        />
                        <button
                          className="btn btn-sm btn-secondary ms-1"
                          onClick={() => incrementQuantity(item.product._id)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>PKR {item.product.price}</td>
                    <td>PKR {item.product.price * item.quantity}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => removeItem(item.product._id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mb-2">
              <label>Discount</label>
              <input
                type="number"
                className="form-control"
                value={discount}
                min="0"
                onChange={(e) => setDiscount(+e.target.value)}
              />
            </div>

            <div className="mb-2">
              <label>Tax</label>
              <input
                type="number"
                className="form-control"
                value={tax}
                min="0"
                onChange={(e) => setTax(+e.target.value)}
              />
            </div>

            <h5 className="text-end">Total: PKR {getTotal()}</h5>

            <div className="mt-3 d-flex gap-2">
              <button className="btn btn-primary" onClick={handleSubmit}>
                Generate Bill
              </button>
              <button className="btn btn-warning" onClick={clearCart}>
                Clear Cart
              </button>
              <button className="btn btn-success" onClick={printBill}>
                Print Bill
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BillPage;