import mongoose from "mongoose";

import userRepository from "../../repositories/UserRepository.js";
import roleRepository from "../../repositories/RoleRepository.js";
import auditLogRepository from "../../repositories/AuditRepository.js";

import {
  comparePassword,
  hashPassword,
} from "../../utils/password/password.service.js";
import { getClientInfo } from "../../utils/security/client-info.js";
import UserRepository from "../../repositories/UserRepository.js";
import LoginHistoryRepository from "../../repositories/LoginHistoryRepository.js";

import sessionService from "../../services/auth/session.service.js";
import AppError from "../../utils/errors/AppError.js";
import jwtService from "../../utils/jwt/jwt.service.js";

class AuthService {
  // register a new user
  async register({
    firstName,
    lastName,
    email,
    password,
    ipAddress = null,
    userAgent = null,
  }) {
    /*
     * =========================================================
     * STEP 1
     * Normalize input
     * =========================================================
     */

    const normalizedEmail = email.trim().toLowerCase();

    const normalizedFirstName = firstName.trim();

    const normalizedLastName = lastName.trim();

    /*
     * =========================================================
     * STEP 2
     * Check duplicate email
     *
     * This is an application-level check.
     * MongoDB unique index remains the final protection.
     * =========================================================
     */

    const existingUser = await userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      const error = new Error("Email is already registered");

      error.statusCode = 409;
      error.code = "EMAIL_ALREADY_EXISTS";

      throw error;
    }

    /*
     * =========================================================
     * STEP 3
     * Find default role
     * =========================================================
     */

    const defaultRole = await roleRepository.findByName("user");

    if (!defaultRole) {
      const error = new Error("Default registration role is not configured");

      error.statusCode = 500;
      error.code = "DEFAULT_ROLE_NOT_FOUND";

      throw error;
    }

    /*
     * =========================================================
     * STEP 4
     * Hash password
     * =========================================================
     */

    const hashedPassword = await hashPassword(password);

    /*
     * =========================================================
     * STEP 5
     * Start MongoDB transaction session
     *
     * IMPORTANT:
     * This is a MongoDB transaction session.
     * It is NOT an authentication/login session.
     * =========================================================
     */

    const session = await mongoose.startSession();

    try {
      let createdUser;

      /*
       * =======================================================
       * STEP 6
       * Execute atomic registration transaction
       * =======================================================
       */

      await session.withTransaction(async () => {
        /*
         * =================================================
         * STEP 6.1
         * Create User
         * =================================================
         */

        createdUser = await userRepository.create(
          {
            firstName: normalizedFirstName,

            lastName: normalizedLastName,

            email: normalizedEmail,

            password: hashedPassword,

            role: defaultRole._id,

            status: "active",

            isEmailVerified: false,
          },

          session,
        );

        /*
         * =================================================
         * STEP 6.2
         * Create Audit Log
         * =================================================
         */

        await auditLogRepository.create(
          {
            action: "USER_REGISTERED",

            actor: createdUser._id,

            targetUser: createdUser._id,

            metadata: {
              email: createdUser.email,

              role: defaultRole.name,
            },

            ipAddress,

            userAgent,
          },

          session,
        );
      });

      /*
       * =======================================================
       * STEP 7
       * Build SAFE response DTO
       *
       * Never return the complete User document.
       * Never return password.
       * =======================================================
       */

      return {
        id: createdUser._id,

        firstName: createdUser.firstName,

        lastName: createdUser.lastName,

        fullName: `${createdUser.firstName} ${createdUser.lastName}`,

        email: createdUser.email,

        role: {
          id: defaultRole._id,

          name: defaultRole.name,
        },

        status: createdUser.status,

        isEmailVerified: createdUser.isEmailVerified,

        createdAt: createdUser.createdAt,
      };
    } catch (error) {
      /*
       * =======================================================
       * STEP 8
       * Handle MongoDB duplicate-key race condition
       *
       * Example:
       *
       * Request A ──┐
       *             ├── same email
       * Request B ──┘
       *
       * MongoDB unique index is the final protection.
       * =======================================================
       */

      if (error?.code === 11000) {
        const duplicateError = new Error("Email is already registered");

        duplicateError.statusCode = 409;

        duplicateError.code = "EMAIL_ALREADY_EXISTS";

        throw duplicateError;
      }

      /*
       * Unknown error:
       * pass it to global error middleware.
       */

      throw error;
    } finally {
      /*
       * =======================================================
       * STEP 9
       * Always release MongoDB session
       * =======================================================
       */

      await session.endSession();
    }
  }

  // login user

  async login({ email, password }, req) {
    const normalizedEmail = email.trim().toLowerCase();

    const { ipAddress, userAgent } = getClientInfo(req);

    /*
     * ------------------------------------------------
     * 1. Find User
     * ------------------------------------------------
     */

    const user = await UserRepository.findByEmailWithPassword(normalizedEmail);

    /*
     * ------------------------------------------------
     * 2. User Enumeration Protection
     * ------------------------------------------------
     */

    if (!user) {
      await LoginHistoryRepository.create({
        email: normalizedEmail,
        status: "failed",
        loginTime: new Date(),
        ipAddress,
        userAgent,
        failureReason: "INVALID_CREDENTIALS",
      });

      throw new AppError("Invalid email or password", 401);
    }

    /*
     * ------------------------------------------------
     * 3. Account Status
     * ------------------------------------------------
     */

    if (user.status !== "active") {
      await LoginHistoryRepository.create({
        userId: user._id,
        email: user.email,
        status: "inactive",
        loginTime: new Date(),
        ipAddress,
        userAgent,
        failureReason: "ACCOUNT_INACTIVE",
      });

      throw new AppError("Account is inactive", 403);
    }

    /*
     * ------------------------------------------------
     * 4. Email Verification
     * ------------------------------------------------
     */

    if (!user.isEmailVerified) {
      await LoginHistoryRepository.create({
        userId: user._id,
        email: user.email,
        status: "unverified",
        loginTime: new Date(),
        ipAddress,
        userAgent,
        failureReason: "EMAIL_NOT_VERIFIED",
      });

      throw new AppError("Please verify your email", 403);
    }

    /*
     * ------------------------------------------------
     * 5. Account Lock
     * ------------------------------------------------
     */

    if (user.isLocked()) {
      await LoginHistoryRepository.create({
        userId: user._id,
        email: user.email,
        status: "locked",
        loginTime: new Date(),
        ipAddress,
        userAgent,
        failureReason: "ACCOUNT_LOCKED",
      });

      throw new AppError("Account temporarily locked", 423);
    }

    /*
     * ------------------------------------------------
     * 6. Password Compare
     * ------------------------------------------------
     */

    const passwordMatched = await comparePassword(password, user.password);

    if (!passwordMatched) {
      user.failedLoginAttempts += 1;

      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      }

      await user.save();

      await LoginHistoryRepository.create({
        userId: user._id,
        email: user.email,
        status: user.failedLoginAttempts >= 5 ? "locked" : "failed",
        loginTime: new Date(),
        ipAddress,
        userAgent,
        failureReason: "INVALID_PASSWORD",
      });

      throw new AppError("Invalid email or password", 401);
    }

    /*
     * ------------------------------------------------
     * 7. Reset Failed Attempts
     * ------------------------------------------------
     */

    user.failedLoginAttempts = 0;
    user.lockUntil = null;

    /*
     * ------------------------------------------------
     * 8. Generate Session ID
     * ------------------------------------------------
     */

    const sessionId = new mongoose.Types.ObjectId();

    /*
     * ------------------------------------------------
     * 9. Generate Tokens
     * ------------------------------------------------
     */

    const accessToken = jwtService.generateAccessToken({
      userId: user._id,
      sessionId,
      roleId: user.role._id,
    });

    const refreshToken = jwtService.generateRefreshToken({
      userId: user._id,
      sessionId,
      roleId: user.role._id,
    });

    /*
     * ------------------------------------------------
     * 10. Session Information
     * ------------------------------------------------
     */

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    /*
     * ------------------------------------------------
     * 11. Create Session
     * ------------------------------------------------
     */

    await sessionService.create({
      userId: user._id,
      refreshToken,
      device: "web",
      browser: "unknown",
      operatingSystem: "unknown",
      ipAddress,
      userAgent,
      expiresAt,
    });

    /*
     * ------------------------------------------------
     * 12. Update Last Login
     * ------------------------------------------------
     */

    user.lastLogin = new Date();

    await user.save();

    /*
     * ------------------------------------------------
     * 13. Login History
     * ------------------------------------------------
     */

    await LoginHistoryRepository.create({
      userId: user._id,
      email: user.email,
      status: "success",
      loginTime: new Date(),
      ipAddress,
      userAgent,
    });

    /*
     * ------------------------------------------------
     * 14. Secure Response DTO
     * ------------------------------------------------
     */

    return {
      accessToken,

      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role.name,
      },

      refreshToken,
    };
  }
}

export default new AuthService();
