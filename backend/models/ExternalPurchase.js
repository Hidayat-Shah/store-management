import mongoose from "mongoose";

const externalPurchaseSchema = new mongoose.Schema({
  medicineName: { type: String, required: true },
  price: { type: Number, required: true },
  customerName: { type: String },
  date: { type: Date, default: Date.now }
});

export default mongoose.model("ExternalPurchase", externalPurchaseSchema);
