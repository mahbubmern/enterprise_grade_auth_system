import crypto from "crypto";
import SessionRepository from "../../repositories/SessionRepository.js";

class SessionService {
  // data receive from controller
  async create({
    userId,
    refreshToken,
    device,
    browser,
    operatingSystem,
    ipAddress,
    userAgent,
    expiresAt,
  }) {
    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    //   service create to SessionRepository database

    return SessionRepository.create({
      userId,
      refreshTokenHash,
      device,
      browser,
      operatingSystem,
      ipAddress,
      userAgent,
      expiresAt,
    });
  }
}

export default new SessionService();
