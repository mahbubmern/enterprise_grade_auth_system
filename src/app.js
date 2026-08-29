import express from "express";
import authRoutes from "./routes/auth/authRoutes.js";
import userRoutes from "./routes/user/userRoutes.js";
import cookieParser from "cookie-parser";
import errorMiddleware from "./middlewares/error.middleware.js";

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
app.use("/api/v1/users", userRoutes);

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
app.use(errorMiddleware);

export default app;
