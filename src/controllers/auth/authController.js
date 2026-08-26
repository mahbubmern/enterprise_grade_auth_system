import authService from "../../services/auth/auth.service.js";

export const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    const result = await authService.register({
      firstName,
      lastName,
      email,
      password,

      ipAddress: req.ip || req.headers["x-forwarded-for"] || null,

      userAgent: req.headers["user-agent"] || null,
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// user login controller
export const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body, req);

    const { refreshToken, ...responseData } = result;

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",

      maxAge: 7 * 24 * 60 * 60 * 1000,

      path: "/api/v1/auth",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: responseData,
    });
  } catch (error) {
    next(error);
  }
};
