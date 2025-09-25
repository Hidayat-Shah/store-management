import React, { useState, useEffect } from "react";
import axios from "axios";
import SalesPage from "./SalesPage";

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [err, setErr] = useState("");

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/orders`);
      if (data.success) setOrders(data.orders);
    } catch {
      setErr("Failed to fetch orders");
    }
  };

  return (
    <div className="container mt-5">
      <h3>Customer Details</h3>
      {err && <div className="alert alert-danger">{err}</div>}

      <table className="table table-striped">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Products</th>
            <th>Total</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>{o.customer}</td>
              <td>
                {o.products.map((p, i) => (
                  <div key={p.product?._id || `${o._id}-${i}`}>
                    {p.product?.name || "External"} x {p.quantity}
                  </div>
                ))}
              </td>
              <td>PKR {o.totalAmount}</td>
              <td>{new Date(o.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Sales summary below */}
      <SalesPage />
    </div>
  );
};

export default OrdersPage;