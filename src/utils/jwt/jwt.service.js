import jwt from "jsonwebtoken";

import config from "../../config/enviornment.js";

// Generate Access Token

export const generateAccessToken = ({ userId, sessionId, roleId }) => {
  return jwt.sign(
    {
      sub: userId.toString(),
      sid: sessionId.toString(),
      rid: roleId.toString(),
    },
    config.access_token,
    {
      expiresIn: config.access_token_expiration,
    },
  );
};

// Generate Refresh token

export const generateRefreshToken = ({ userId, sessionId }) => {
  return jwt.sign(
    {
      sub: userId.toString(),
      sid: sessionId.toString(),
    },
    config.refresh_token,
    {
      expiresIn: config.refresh_token_expiration,
    },
  );
};
