import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const SalesPage = () => {
  const [daily, setDaily] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [yearly, setYearly] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [error, setError] = useState("");
  const [totals, setTotals] = useState({
    dailySales: 0,
    dailyProfit: 0,
    monthlySales: 0,
    monthlyProfit: 0,
    yearlySales: 0,
    yearlyProfit: 0,
  });
  const API_URL = import.meta.env.VITE_API_URL;
  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      // ===== Daily sales (last 7 days) =====
      const resDaily = await axios.get(`${API_URL}/api/orders/sales/daily`);
      const dailyData = Object.entries(resDaily.data.dailyTotals).map(
        ([date, values]) => ({
          date,
          sales: values.totalSales,
          profit: values.totalProfit,
        })
      );

      // Get latest day’s totals
      const lastDay = dailyData[dailyData.length - 1] || {
        sales: 0,
        profit: 0,
      };

      setDaily(dailyData);

      // ===== Monthly sales (12 months of current year) =====
      let monthlyData = [];
      const year = new Date().getFullYear();
      let currentMonthTotal = 0;
      let currentMonthProfit = 0;

      for (let m = 0; m < 12; m++) {
        const res = await axios.get(
          `${API_URL}/api/orders/sales/monthly?year=${year}&month=${m}`
        );

        monthlyData.push({
          month: m + 1,
          sales: res.data.totalSales,
          profit: res.data.totalProfit || 0,
        });

        if (m === new Date().getMonth()) {
          currentMonthTotal = res.data.totalSales;
          currentMonthProfit = res.data.totalProfit || 0;
        }
      }
      setMonthly(monthlyData);

      // ===== Yearly sales (last 5 years) =====
      let yearlyData = [];
      const currentYear = new Date().getFullYear();
      let currentYearTotal = 0;
      let currentYearProfit = 0;

      for (let y = currentYear - 4; y <= currentYear; y++) {
        const res = await axios.get(
          `${API_URL}/api/orders/sales/yearly?year=${y}`
        );

        yearlyData.push({
          year: y,
          sales: res.data.totalSales,
          profit: res.data.totalProfit || 0,
        });

        if (y === currentYear) {
          currentYearTotal = res.data.totalSales;
          currentYearProfit = res.data.totalProfit || 0;
        }
      }
      setYearly(yearlyData);

      // ===== Top Selling Products =====
      const topRes = await axios.get(
        `${API_URL}/api/orders/sales/top-products`
      );
      setTopProducts(
        topRes.data.topProducts.map((p) => ({
          name: p.product?.name || "Unknown",
          qty: p.totalQty,
        }))
      );

      // ✅ Save totals (sales + profit)
      setTotals({
        dailySales: lastDay.sales,
        dailyProfit: lastDay.profit,
        monthlySales: currentMonthTotal,
        monthlyProfit: currentMonthProfit,
        yearlySales: currentYearTotal,
        yearlyProfit: currentYearProfit,
      });
    } catch (err) {
      setError("Failed to fetch sales data");
    }
  };

  return (
    <div className="container mt-5">
      <h2>Sales Dashboard</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      {/* Numeric Totals */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card p-3 text-center">
            <h5>Daily Sales</h5>
            <h3>PKR {totals.dailySales}</h3>
            <p>Profit: PKR {totals.dailyProfit}</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 text-center">
            <h5>Monthly Sales</h5>
            <h3>PKR {totals.monthlySales}</h3>
            <p>Profit: PKR {totals.monthlyProfit}</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 text-center">
            <h5>Yearly Sales</h5>
            <h3>PKR {totals.yearlySales}</h3>
            <p>Profit: PKR {totals.yearlyProfit}</p>
          </div>
        </div>
      </div>

      {/* Daily Sales Line Chart */}
      <div className="card p-3 mb-4">
        <h5>Daily Sales (Last 7 Days)</h5>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={daily}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="sales" stroke="#8884d8" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly Sales Bar Chart */}
      <div className="card p-3 mb-4">
        <h5>Monthly Sales ({new Date().getFullYear()})</h5>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthly}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="sales" fill="#82ca9d" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Yearly Sales Line Chart */}
      <div className="card p-3 mb-4">
        <h5>Yearly Sales (Last 5 Years)</h5>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={yearly}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="sales" stroke="#ff7300" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Top Products Section */}
      <div className="card p-3 mb-4">
        <h5>Top Selling Products</h5>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={topProducts}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="qty" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>

        <table className="table table-striped mt-3">
          <thead>
            <tr>
              <th>Product</th>
              <th>Total Quantity Sold</th>
            </tr>
          </thead>
          <tbody>
            {topProducts.map((p, i) => (
              <tr key={i}>
                <td>{p.name}</td>
                <td>{p.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button className="btn btn-primary" onClick={fetchSales}>
        Refresh Sales
      </button>
    </div>
  );
};

export default SalesPage;
