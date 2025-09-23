import express from "express";
import { createOrder, getOrders, dailySales, monthlySales, yearlySales } from "../controllers/orderController.js";
import { topProducts } from "../controllers/orderController.js";


const router = express.Router();

router.post("/", createOrder);
router.get("/", getOrders);
router.get("/sales/daily", dailySales);
router.get("/sales/monthly", monthlySales);
router.get("/sales/yearly", yearlySales);
router.get("/sales/top-products", topProducts);
export default router;
