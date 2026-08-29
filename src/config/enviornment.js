import dotenv from "dotenv";
dotenv.config();

export default {
  port: process.env.PORT,
  mongo_uri: process.env.MONGO_URI,

  jwt: {
    access_token: process.env.JWT_ACCESS_TOKEN,
    refresh_token: process.env.JWT_REFESH_TOKEN,
    access_token_expiration: process.env.ACCESS_TOKEN_EXPIRATION || "15m",
    refresh_token_expiration: process.env.REFRESH_TOKEN_EXPIRATION || "7d",
    algorithm: "HS256",
    issuer: "enterprise-alert-management-api",
    audience: "enterprise-alert-management-client",
  },

  cookie_token: process.env.COOKIE_SECRECT_TOKEN,
};
