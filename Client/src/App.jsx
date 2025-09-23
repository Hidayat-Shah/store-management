import React from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import AdminAuthPage from "./pages/AdminAuthPage";
import ProductPage from "./pages/ProductPage";
import ExternalPurchasePage from "./pages/ExternalPurchasePage";
import SupplierPage from "./pages/SupplierPage";
import OrdersPage from "./pages/OrdersPage";
import BillPage from "./pages/BillPage";

// Layout Component
function Layout({ children }) {
  const location = useLocation(); // ✅ detect current path

  const navItems = [
    { path: "/billpage", label: "🧾 Billing" },
    { path: "/order", label: "📊 Sales Report" },
    { path: "/products", label: "💊 Products" },
    { path: "/supplier", label: "🚚 Suppliers" },
    { path: "/external-purchases", label: "📝 External Purchases" },
  ];

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div
        className="bg-dark text-white p-3 position-fixed"
        style={{ width: "220px", height: "100vh", overflowY: "auto" }}
      >
        <h4 className="text-center mb-4">Dashboard</h4>
        <ul className="nav flex-column">
          {navItems.map((item) => (
            <li className="nav-item mb-2" key={item.path}>
              <Link
                to={item.path}
                className={`nav-link ${
                  location.pathname === item.path
                    ? "bg-secondary  text-white rounded"
                    : "text-white"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Main content */}
      <div className="flex-grow-1" style={{ marginLeft: "220px" }}>
        {/* Navbar */}
        <nav className="navbar navbar-light bg-light shadow-sm px-4">
          <span className="navbar-brand"> Zubair Medical Store</span>
          <button className="btn btn-outline-danger btn-sm">Logout</button>
        </nav>

        {/* Page Content (scrollable) */}
        <div className="p-4" style={{ height: "calc(100vh - 56px)", overflowY: "auto" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

// App Component
function App() {
  return (
    <Router>
      <Routes>
        {/* Auth pages */}
        <Route path="/" element={<AdminAuthPage isLogin={true} />} />
        <Route path="/admins/register" element={<AdminAuthPage isLogin={false} />} />

        {/* Dashboard pages wrapped with Layout */}
        <Route
          path="/products"
          element={
            <Layout>
              <ProductPage />
            </Layout>
          }
        />
        <Route
          path="/external-purchases"
          element={
            <Layout>
              <ExternalPurchasePage />
            </Layout>
          }
        />
        <Route
          path="/supplier"
          element={
            <Layout>
              <SupplierPage />
            </Layout>
          }
        />
        <Route
          path="/order"
          element={
            <Layout>
              <OrdersPage />
            </Layout>
          }
        />
        <Route
          path="/billpage"
          element={
            <Layout>
              <BillPage />
            </Layout>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;