import jwtService from "../utils/jwt/jwt.service.js";
import userRepository from "../repositories/UserRepository.js";
import AppError from "../utils/errors/AppError.js";

// get Bearer token

const getBearerToken = (req) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError(
      "Authentication required",
      401,
      "AUTHENTICATION_REQUIRED",
    );
  }

  if (!authHeader.startsWith("Bearer ")) {
    throw new AppError(
      "Invalid authorization header",
      401,
      "INVALID_AUTHORIZATION_HEADER",
    );
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    throw new AppError(
      "Authentication required",
      401,
      "AUTHENTICATION_REQUIRED",
    );
  }

  return token;
};

// user Authentication

const authenticate = async (req, res, next) => {
  try {
    const token = getBearerToken(req);

    let payload;

    try {
      payload = jwtService.verifyAccessToken(token);
    } catch (error) {
      if (error?.name === "TokenExpiredError") {
        throw new AppError("Access token expired", 401, "ACCESS_TOKEN_EXPIRED");
      }

      throw new AppError("Invalid access token", 401, "INVALID_ACCESS_TOKEN");
    }

    if (!payload?.sub || !payload?.sid || !payload?.rid) {
      throw new AppError("Invalid access token", 401, "INVALID_ACCESS_TOKEN");
    }

    const user = await userRepository.findById(payload.sub);

    if (!user) {
      throw new AppError("Authentication required", 401, "USER_NOT_FOUND");
    }

    if (user.status !== "active") {
      throw new AppError("Account is not active", 401, "ACCOUNT_NOT_ACTIVE");
    }

    if (!user.isEmailVerified) {
      throw new AppError(
        "Email verification required",
        401,
        "EMAIL_NOT_VERIFIED",
      );
    }

    req.user = {
      id: String(user._id),
      role: user.role,
      sessionId: String(payload.sid),
      roleId: String(payload.rid),
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

export default authenticate;
