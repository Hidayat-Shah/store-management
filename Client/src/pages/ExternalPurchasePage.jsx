import React, { useState, useEffect } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

const ExternalPurchasePage = () => {
  const [form, setForm] = useState({
    medicineName: "",
    price: "",
    customerName: "",
  });
  const [purchases, setPurchases] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const API_URL = import.meta.env.VITE_API_URL;

  // Fetch all purchases
  const fetchPurchases = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/external-purchases`);
      if (data.success) {
        setPurchases(data.purchases);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch purchases");
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  // Handle form change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const { data } = await axios.post(`${API_URL}/api/external-purchases`, form);
      setMessage("Purchase added successfully!");
      setForm({ medicineName: "", price: "", customerName: "" });
      fetchPurchases();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add purchase");
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/external-purchases/${id}`);
      setMessage("Purchase deleted successfully!");
      fetchPurchases();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete purchase");
    }
  };

  return (
    <div className="container mt-5">
      <h3 className="mb-4">External Purchases</h3>

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {/* Add Purchase Form */}
      <div className="card p-3 mb-4">
  <form onSubmit={handleSubmit}>
    <div className="row g-3 align-items-end">
      <div className="col-md-3">
        <label className="form-label">Medicine Name</label>
        <input
          type="text"
          className="form-control"
          name="medicineName"
          value={form.medicineName}
          onChange={handleChange}
          required
        />
      </div>

      <div className="col-md-3">
        <label className="form-label">Price</label>
        <input
          type="number"
          className="form-control"
          name="price"
          value={form.price}
          onChange={handleChange}
          required
        />
      </div>

      <div className="col-md-3">
        <label className="form-label">Customer Name</label>
        <input
          type="text"
          className="form-control"
          name="customerName"
          value={form.customerName}
          onChange={handleChange}
        />
      </div>

      <div className="col-md-3">
        <button type="submit" className="btn btn-primary w-100">
          Add Purchase
        </button>
      </div>
    </div>
  </form>
</div>


      {/* Purchase List */}
      <h5>All Purchases</h5>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Medicine</th>
            <th>Price</th>
            <th>Customer</th>
            <th>Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {purchases.map((p) => (
            <tr key={p._id}>
              <td>{p.medicineName}</td>
              <td>{p.price}</td>
              <td>{p.customerName || "-"}</td>
              <td>{new Date(p.date).toLocaleDateString()}</td>
              <td>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(p._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ExternalPurchasePage;