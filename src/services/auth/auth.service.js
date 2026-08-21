import mongoose from "mongoose";

import userRepository from "../../repositories/UserRepository.js";
import roleRepository from "../../repositories/RoleRepository.js";
import auditLogRepository from "../../repositories/AuditLogRepository.js";

import { hashPassword } from "../../utils/password/password.service.js";

class AuthService {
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
}

export default new AuthService();
