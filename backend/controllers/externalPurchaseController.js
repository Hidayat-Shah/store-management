import ExternalPurchase from "../models/ExternalPurchase.js";

export const addExternalPurchase = async (req, res) => {
  try {
    const purchase = new ExternalPurchase(req.body);
    await purchase.save();
    res.status(201).json({ success: true, purchase });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getExternalPurchases = async (req, res) => {
  try {
    const purchases = await ExternalPurchase.find().sort({ date: -1 });
    res.json({ success: true, purchases });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getExternalPurchaseById = async (req, res) => {
  try {
    const purchase = await ExternalPurchase.findById(req.params.id);
    if (!purchase) return res.status(404).json({ success: false, message: "Purchase not found" });
    res.json({ success: true, purchase });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateExternalPurchase = async (req, res) => {
  try {
    const purchase = await ExternalPurchase.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!purchase) return res.status(404).json({ success: false, message: "Purchase not found" });
    res.json({ success: true, purchase });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteExternalPurchase = async (req, res) => {
  try {
    const purchase = await ExternalPurchase.findByIdAndDelete(req.params.id);
    if (!purchase) return res.status(404).json({ success: false, message: "Purchase not found" });
    res.json({ success: true, message: "Purchase deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
