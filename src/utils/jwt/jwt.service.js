import jwt from "jsonwebtoken";

import config from "../../config/enviornment.js";

class jwtService {
  constructor() {
    this.accessSecret =
      config.jwt?.access_token || process.env.JWT_ACCESS_TOKEN;
    this.refreshSecret =
      config.jwt?.refresh_token || process.env.JWT_REFESH_TOKEN;
    this.algorithm = config.jwt?.algorithm;
    this.issuer = config.jwt?.issuer;
    this.audience = config.jwt?.audience;

    if (!this.accessSecret) {
      throw new Error(
        "FATAL: JWT_ACCESS_TOKEN is missing in environment variables.",
      );
    }

    if (!this.refreshSecret) {
      throw new Error(
        "FATAL: JWT_REFRESH_TOKEN is missing in environment variables.",
      );
    }
  }

  // build payload

  buildPayload({ userId, sessionId, roleId }) {
    return {
      sub: String(userId),
      sid: String(sessionId),
      rid: String(roleId),
    };
  }

  // Generate Access Token

  generateAccessToken({ userId, sessionId, roleId }) {
    const payload = this.buildPayload({ userId, sessionId, roleId });

    return jwt.sign(payload, this.accessSecret, {
      algorithm: this.algorithm,
      issuer: this.issuer,
      audience: this.audience,
      jwtid: String(sessionId),
      expiresIn: config.jwt?.access_token_expiration,
    });
  }

  // Generate Refresh Token

  generateRefreshToken({ userId, sessionId, roleId }) {
    const payload = this.buildPayload({ userId, sessionId, roleId });
    return jwt.sign(payload, this.refreshSecret, {
      jwtid: String(sessionId),
      issuer: this.issuer,
      audience: this.audience,
      algorithm: this.algorithm,
      expiresIn: config.jwt?.refresh_token_expiration,
    });
  }

  // verify Access token
  verifyAccessToken(token) {
    return jwt.verify(token, this.accessSecret, {
      algorithms: [this.algorithm],
      issuer: this.issuer,
      audience: this.audience,
    });
  }

  // verify refresh token
  verifyRefreshToken(token) {
    return jwt.verify(token, this.refreshSecret, {
      algorithms: [this.algorithm],
      issuer: this.issuer,
      audience: this.audience,
    });
  }
}

export default new jwtService();
