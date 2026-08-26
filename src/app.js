import express from "express";
import authRoutes from "./routes/auth/authRoutes.js";
import cookieParser from "cookie-parser";

const app = express();

//middleware
//body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// cookie-parser
app.use(cookieParser());

/*
 * API Routes
 */

app.use("/api/v1/auth", authRoutes);
/*
    health check
*/
app.use("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is Healthy",
  });
});

/*
 * 404
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

/*
 * Global error handler
 */
app.use((error, req, res, next) => {
  console.error(error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : "Internal server error",
  });
});

export default app;
