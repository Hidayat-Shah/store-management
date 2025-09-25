import React, { useState, useEffect } from "react";
import axios from "axios";

const ProductPage = () => {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    costPrice: "",
    price: "",
    stock: "",
    expiryDate: "",
    supplierId: ""
  });
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // ✅ Use environment variable
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchSuppliers();
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/products`);
      if (data.success) setProducts(data.products);
    } catch {
      setErr("Failed to load products");
    }
  };

  const fetchSuppliers = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/suppliers`);
      if (data.success) setSuppliers(data.suppliers);
    } catch (e) {
      console.error(e);
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setMsg("");

    const payload = {
      name: form.name.trim(),
      costPrice: Number(form.costPrice),
      price: Number(form.price),
      stock: Number(form.stock),
    };
    if (form.expiryDate) payload.expiryDate = form.expiryDate;
    if (form.supplierId) payload.supplierId = form.supplierId;

    try {
      if (editId) {
        await axios.put(`${API_URL}/api/products/${editId}`, payload);
        setMsg("Product updated successfully");
      } else {
        await axios.post(`${API_URL}/api/products`, payload);
        setMsg("Product added successfully");
      }
      setForm({
        name: "",
        costPrice: "",
        price: "",
        stock: "",
        expiryDate: "",
        supplierId: ""
      });
      setEditId(null);
      fetchProducts();
    } catch (error) {
      setErr(error.response?.data?.message || "Server error");
    }
  };

  const handleEdit = (p) => {
    setForm({
      name: p.name,
      costPrice: p.costPrice || "",
      price: p.price,
      stock: p.stock,
      expiryDate: p.expiryDate ? p.expiryDate.slice(0, 10) : "",
      supplierId: p.supplierId?._id || ""
    });
    setEditId(p._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await axios.delete(`${API_URL}/api/products/${id}`);
      fetchProducts();
    } catch {
      setErr("Delete failed");
    }
  };

  return (
    <div className="container mt-4">
      <h2>Product Management</h2>
      {err && <div className="alert alert-danger">{err}</div>}
      {msg && <div className="alert alert-success">{msg}</div>}

      {/* Form */}
      <form onSubmit={handleSubmit} className="card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-4">
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Name"
              className="form-control"
            />
          </div>
          <div className="col-md-4">
            <input
              name="costPrice"
              value={form.costPrice}
              onChange={handleChange}
              required
              type="number"
              placeholder="Cost Price"
              className="form-control"
            />
          </div>
          <div className="col-md-4">
            <input
              name="price"
              value={form.price}
              onChange={handleChange}
              required
              type="number"
              placeholder="Selling Price"
              className="form-control"
            />
          </div>
        </div>

        <div className="row g-2 mt-2">
          <div className="col-md-4">
            <input
              name="stock"
              value={form.stock}
              onChange={handleChange}
              required
              type="number"
              placeholder="Stock"
              className="form-control"
            />
          </div>
          <div className="col-md-4">
            <input
              name="expiryDate"
              value={form.expiryDate}
              onChange={handleChange}
              type="date"
              className="form-control"
            />
          </div>
          <div className="col-md-4">
            <select
              name="supplierId"
              value={form.supplierId}
              onChange={handleChange}
              className="form-control"
            >
              <option value="">Select supplier (optional)</option>
              {suppliers.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3">
          <button type="submit" className="btn btn-primary">
            {editId ? "Update" : "Add"}
          </button>
          {editId && (
            <button
              type="button"
              className="btn btn-secondary ms-2"
              onClick={() => {
                setEditId(null);
                setForm({
                  name: "",
                  costPrice: "",
                  price: "",
                  stock: "",
                  expiryDate: "",
                  supplierId: ""
                });
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Product List */}
      <div className="row">
        {products.map((p) => (
          <div key={p._id} className="col-md-4 mb-4">
            <div className="card shadow-sm h-100">
              <div className="card-body">
                <h5 className="card-title text-primary">{p.name}</h5>
                <ul className="list-unstyled mb-3">
                  <li><strong>Cost Price: </strong>{p.costPrice}</li>
                  <li><strong>Selling Price: </strong>{p.price}</li>
                  <li>
                    <strong>Stock:</strong>{" "}
                    {p.stock > 10 ? (
                      <span className="badge bg-success">{p.stock} In Stock</span>
                    ) : p.stock > 0 ? (
                      <span className="badge bg-warning text-dark">{p.stock} Low Stock</span>
                    ) : (
                      <span className="badge bg-danger">Out of Stock</span>
                    )}
                  </li>
                  <li>
                    <strong>Expiry:</strong>{" "}
                    {p.expiryDate
                      ? new Date(p.expiryDate).toLocaleDateString("en-GB")
                      : "N/A"}
                  </li>
                  <li className="text-muted small">
                    Supplier: {p.supplierId?.name || "N/A"}
                  </li>
                </ul>
                <div className="d-flex justify-content-between">
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => handleEdit(p)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(p._id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductPage;