require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const cors = require("cors");

const { connectDB } = require("./db");

const logger = require("./middlewares/logger");
const errorHandler = require("./middlewares/error");

const productRoutes = require("./routes/products");
const cartRoutes = require("./routes/cart");
const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/orders");
const paymentRoutes = require("./routes/payments");
const uploadRoutes = require("./routes/uploads");
const categoryRoutes = require("./routes/categories");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(logger);

//  serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) =>
  res.json({ ok: true, message: "PlantMon API running 🌱" })
);

app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/supplier-earnings", require("./routes/supplierEarnings"));
app.use("/api/supplier-payouts", require("./routes/supplierPayouts"));
app.use("/api/shipments", require("./routes/shipments"));
app.use("/api/uploads", uploadRoutes);
app.use(cors({origin: "http://localhost:5173"}));

//  TEST endpoint (must be before errorHandler)
app.get("/boom", (req, res) => {
  throw new Error("TEST LOG");
});

//  error handler MUST be last
app.use(errorHandler);

(async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
})();