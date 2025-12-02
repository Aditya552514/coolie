require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const connectDB = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

const app = express();

// Connect to MongoDB
connectDB();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// CORS (Very Important for deployment)
app.use(
  cors({
    origin: process.env.CLIENT_URL,   // Frontend URL (Netlify/Vercel)
    credentials: true,
  })
);

// Resume uploads folder
app.use(
  "/uploads/resumes",
  express.static(path.join(__dirname, "/uploads/resumes"))
);

// API Routes
app.use("/api/users", userRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);

// Base route
app.get("/", (req, res) => {
  res.send({ message: "MERN Job Portal Backend is running 🚀" });
});

// Error handler middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || "Server Error" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🔥 Server started on port ${PORT}`);
});
