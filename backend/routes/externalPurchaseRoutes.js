import express from "express";
import {
  addExternalPurchase,
  getExternalPurchases,
  getExternalPurchaseById,
  updateExternalPurchase,
  deleteExternalPurchase
} from "../controllers/externalPurchaseController.js";

const router = express.Router();

// CRUD routes
router.post("/", addExternalPurchase);             // Create
router.get("/", getExternalPurchases);            // Get all
router.get("/:id", getExternalPurchaseById);      // Get by ID
router.put("/:id", updateExternalPurchase);       // Update
router.delete("/:id", deleteExternalPurchase);    // Delete

export default router;
