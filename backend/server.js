import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import dotenv from "dotenv";


// Load env vars
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect MongoDB
connectDB();

// Import routes
import adminRoutes from "./routes/adminRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import externalPurchaseRoutes from "./routes/externalPurchaseRoutes.js";

// Use routes
app.use("/api/admins", adminRoutes);
app.use("/api/products", productRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/external-purchases", externalPurchaseRoutes);

// Port from .env or default
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
