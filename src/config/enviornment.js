import dotenv from "dotenv";
dotenv.config();

export default {
    port:process.env.PORT,
    mongo_uri:process.env.MONGODB_URI,
    access_token:process.env.JWT_ACCESS_SECRET_TOKEN,
    refresh_token:process.env.JWT_REFRESH_SECRET_TOKEN,
    cookie_token: process.env.COOKIE_SECRET_TOKEN,
    access_token_expiration:process.env.JWT_ACCESS_TOKEN_EXPIRATION,
    refresh_token_expiration:process.env.JWT_REFRESH_TOKEN_EXPIRATION
}