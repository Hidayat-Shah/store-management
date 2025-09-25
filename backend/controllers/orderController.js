import Order from "../models/Order.js";
import Product from "../models/Product.js";
import ExternalPurchase from "../models/ExternalPurchase.js";

export const createOrder = async (req, res) => {
  try {
    console.log("Incoming Order:", req.body);
    const { customer, products, discount = 0, tax = 0 } = req.body;

    let totalAmount = 0;
    let totalProfit = 0;
    const finalProducts = [];

    for (let item of products) {
      const product = await Product.findById(item.product);

      if (!product) {
        // Save as external purchase if product not found
        await ExternalPurchase.create({
          medicineName: item.name || "Unknown",
          customerName: customer,
          price: item.price || 0,
        });
        continue;
      }

      if (product.stock <= 0) {
        // Out of stock → log as external purchase
        await ExternalPurchase.create({
          medicineName: product.name,
          customerName: customer,
          price: product.price,
        });
        continue;
      }

      const qty = Math.min(product.stock, item.quantity);
      const lineAmount = product.price * qty;
      const lineProfit = (product.price - product.costPrice) * qty;

      totalAmount += lineAmount;
      totalProfit += lineProfit;

      // Reduce stock
      await Product.findByIdAndUpdate(product._id, { $inc: { stock: -qty } });

      finalProducts.push({
        product: product._id,
        name: product.name,
        quantity: qty,
        price: product.price,
        costPrice: product.costPrice,
      });
    }

    // Apply discount & tax
    totalAmount = totalAmount - discount + tax;

    // Save order
    const order = new Order({
      customer,
      products: finalProducts,
      discount,
      tax,
      totalAmount,
      profit: totalProfit,
    });

    await order.save();

    res.status(201).json({ success: true, order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};



export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("products.product");
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const dailySales = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastWeek = new Date(today);
    lastWeek.setDate(today.getDate() - 6); // 7 days ago

    // Fetch all orders from last 7 days
    const sales = await Order.find({
      createdAt: { $gte: lastWeek, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
    });

    // Group by day
    const dailyTotals = {};
    for (let i = 6; i >= 0; i--) {
      let d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10); // YYYY-MM-DD
      dailyTotals[key] = { totalSales: 0, totalProfit: 0 };
    }

    for (let order of sales) {
      const d = new Date(order.createdAt);
      d.setHours(0, 0, 0, 0);
      const key = d.toISOString().slice(0, 10);
      if (dailyTotals[key]) {
        dailyTotals[key].totalSales += order.totalAmount;
        dailyTotals[key].totalProfit += order.profit;
      }
    }

    res.json({ success: true, dailyTotals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



export const monthlySales = async (req, res) => {
  try {
    const { year, month } = req.query;
    const start = new Date(year, month, 1);
    const end = new Date(year, parseInt(month) + 1, 1);

    const sales = await Order.find({ createdAt: { $gte: start, $lt: end } });

    const totalSales = sales.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalProfit = sales.reduce((sum, order) => sum + order.profit, 0);

    res.json({
      success: true,
      month: `${year}-${parseInt(month) + 1}`,
      totalSales,
      totalProfit,   // 👈 added
      orders: sales,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


export const yearlySales = async (req, res) => {
  try {
    const { year } = req.query;
    const start = new Date(year, 0, 1);
    const end = new Date(parseInt(year) + 1, 0, 1);

    const sales = await Order.find({ createdAt: { $gte: start, $lt: end } });

    const totalSales = sales.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalProfit = sales.reduce((sum, order) => sum + order.profit, 0);

    res.json({
      success: true,
      year,
      totalSales,
      totalProfit,   // 👈 added
      orders: sales,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
export const topProducts = async (req, res) => {
  try {
    // Aggregate sales by product
    const pipeline = [
      { $unwind: "$products" },
      {
        $group: {
          _id: "$products.product",
          totalQty: { $sum: "$products.quantity" },
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      { $sort: { totalQty: -1 } },
      { $limit: 5 }, // top 5
    ];

    const result = await Order.aggregate(pipeline);
    res.json({ success: true, topProducts: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
