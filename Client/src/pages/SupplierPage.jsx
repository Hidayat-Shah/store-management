import React, { useState, useEffect } from "react";
import axios from "axios";

const SupplierPage = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [suppliers, setSuppliers] = useState([]);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/suppliers`);
      if (data.success) setSuppliers(data.suppliers);
    } catch (err) {
      setError("Failed to load suppliers");
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setMessage("");

    try {
      if (editId) {
        await axios.put(`${API_URL}/api/suppliers/${editId}`, form);
        setMessage("Supplier updated successfully");
      } else {
        await axios.post(`${API_URL}/api/suppliers`, form);
        setMessage("Supplier added successfully");
      }
      setForm({ name: "", email: "", phone: "" });
      setEditId(null);
      fetchSuppliers();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleEdit = (supplier) => {
    setForm({ name: supplier.name, email: supplier.email, phone: supplier.phone });
    setEditId(supplier._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this supplier?")) return;
    try {
      await axios.delete(`${API_URL}/api/suppliers/${id}`);
      setMessage("Supplier deleted successfully");
      fetchSuppliers();
    } catch (err) {
      setError("Delete failed");
    }
  };

  return (
    <div className="container mt-5">
      <h3 className="mb-4">Supplier Management</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {/* Form */}
      <form onSubmit={handleSubmit} className="card p-3 mb-4 row g-3">
        <div className="col-md-3">
          <input type="text" className="form-control" name="name"
            value={form.name} onChange={handleChange} required placeholder="Name" />
        </div>
        <div className="col-md-3">
          <input type="email" className="form-control" name="email"
            value={form.email} onChange={handleChange} placeholder="Email" />
        </div>
        <div className="col-md-3">
          <input type="text" className="form-control" name="phone"
            value={form.phone} onChange={handleChange} placeholder="Phone" />
        </div>
        <div className="col-md-3">
          <button type="submit" className="btn btn-primary w-100">
            {editId ? "Update Supplier" : "Add Supplier"}
          </button>
        </div>
      </form>

      {/* Supplier List */}
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Name</th><th>Email</th><th>Phone</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {suppliers.map((sup) => (
            <tr key={sup._id}>
              <td>{sup.name}</td>
              <td>{sup.email}</td>
              <td>{sup.phone}</td>
              <td>
                <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(sup)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(sup._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SupplierPage;
