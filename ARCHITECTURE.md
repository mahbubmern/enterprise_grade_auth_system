# Enterprise Alert Management System
# Architecture Specification

---

# 1. High-Level Architecture

The system is a MERN-based enterprise Alert Management / SOC Event Management platform.

High-level architecture:

                    Internet / Internal Network
                              |
                              v
                         Nginx / Gateway
                              |
                    +---------+---------+
                    |                   |
                    v                   v
               React Frontend      Express API
                                        |
                 +----------------------+----------------+
                 |                      |                |
                 v                      v                v
          Authentication          Alert Services    Other Services
                 |
                 v
             MongoDB
                 |
          +------+------+
          |             |
          v             v
        Redis        BullMQ
                        |
                        v
                    Workers
                        |
                        v
                Event Processing
                        |
             +----------+----------+
             |                     |
             v                     v
        Normalization          Correlation
                                  |
                                  v
                                Alerts

Socket.IO provides real-time communication between clients and backend.

---

# 2. Backend Architecture

Recommended backend structure:

src/
│
├── config/
│   ├── database.js
│   ├── redis.js
│   └── environment.js
│
├── models/
│   ├── User.js
│   ├── Role.js
│   ├── Permission.js
│   ├── Session.js
│   ├── LoginHistory.js
│   ├── AuditLog.js
│   ├── PasswordResetToken.js
│   ├── EmailVerificationToken.js
│   └── Alert.js
│
├── controllers/
│   ├── auth/
│   ├── users/
│   ├── roles/
│   ├── permissions/
│   ├── alerts/
│   └── reports/
│
├── services/
│   ├── auth/
│   ├── users/
│   ├── roles/
│   ├── permissions/
│   ├── alerts/
│   ├── notification/
│   └── audit/
│
├── repositories/
│   ├── UserRepository.js
│   ├── RoleRepository.js
│   ├── PermissionRepository.js
│   ├── SessionRepository.js
│   ├── AuditLogRepository.js
│   └── AlertRepository.js
│
├── middleware/
│   ├── validateRequest.js
│   ├── authentication.middleware.js
│   ├── authorization.middleware.js
│   ├── rateLimit.middleware.js
│   └── error.middleware.js
│
├── validators/
│   ├── auth/
│   │   ├── register.validator.js
│   │   ├── login.validator.js
│   │   ├── refresh.validator.js
│   │   ├── logout.validator.js
│   │   └── password.validator.js
│   ├── users/
│   └── alerts/
│
├── routes/
│   ├── auth.routes.js
│   ├── users.routes.js
│   ├── roles.routes.js
│   ├── permissions.routes.js
│   ├── alerts.routes.js
│   └── reports.routes.js
│
├── utils/
│   ├── jwt/
│   │   └── jwt.service.js
│   ├── password/
│   │   └── password.service.js
│   ├── response/
│   │   └── response.js
│   └── security/
│
├── seeders/
│   ├── permissions.js
│   ├── permissionSeeder.js
│   ├── roleSeeder.js
│   ├── adminSeeder.js
│   └── runSeeder.js
│
├── sockets/
│   ├── socket.server.js
│   ├── socket.authentication.js
│   ├── socket.authorization.js
│   ├── notification.socket.js
│   └── chat.socket.js
│
├── queues/
│   ├── event.queue.js
│   ├── normalization.queue.js
│   └── correlation.queue.js
│
├── workers/
│   ├── normalization.worker.js
│   └── correlation.worker.js
│
└── app.js

# 3A. Authentication Implementation Standard — Lesson 10

Lesson 10 is the canonical production-oriented Login implementation baseline. Future authentication lessons must preserve these architectural boundaries and naming conventions unless a later lesson explicitly introduces a justified correction.

## Login request flow

Client
↓
Login Validator
↓
validateRequest middleware
↓
Auth Controller
↓
Auth Service
↓
Repositories / Security Utilities / Session Service
↓
MongoDB
↓
Secure Response

## Login business pipeline

1. Normalize email.
2. Capture request client metadata (IP address and User-Agent).
3. Find the user with password explicitly selected.
4. Return a generic `Invalid email or password` response when the account does not exist.
5. Check account status.
6. Check email verification status.
7. Check account lock (`lockUntil`).
8. Compare the submitted password using bcrypt.
9. On failed password verification, increment `failedLoginAttempts` and lock for 15 minutes after 5 failed attempts.
10. On successful login, reset failed-attempt state.
11. Generate a unique Session ObjectId before generating JWTs.
12. Generate a short-lived access token.
13. Generate a refresh token bound to the session.
14. Hash the refresh token with SHA-256 before database storage.
15. Create a device-specific session.
16. Update `lastLogin`.
17. Create a login-history record.
18. Return only safe user data and the access token in the JSON response.
19. Send the refresh token through an HttpOnly cookie, not the JSON response body.

## Canonical authentication files introduced/used in Lesson 10

```text
src/
├── controllers/auth/auth.controller.js
├── models/User.js
├── models/Session.js
├── models/LoginHistory.js
├── repositories/UserRepository.js
├── repositories/SessionRepository.js
├── repositories/LoginHistoryRepository.js
├── services/auth/auth.service.js
├── services/auth/session.service.js
├── validators/auth/login.validator.js
├── utils/password/password.service.js
├── utils/jwt/jwt.service.js
└── utils/security/client-info.js
```

## Responsibility boundaries

### Controller

`auth.controller.js` remains thin. It receives the request, calls `authService.login()`, sets the secure refresh-token cookie, and returns the HTTP response. Business rules must not be moved into the controller.

### Auth Service

`auth.service.js` owns the Login business workflow: status checks, verification checks, account-lock checks, password verification, failed-attempt handling, session/token orchestration, login history, last-login update, and response DTO preparation.

### User Repository

`UserRepository.js` owns user persistence. Login uses a dedicated `findByEmailWithPassword(email)` method because the User password field is `select: false`.

### Session Service / Repository

`session.service.js` coordinates session creation and hashes the refresh token before persistence. `SessionRepository.js` owns Session database operations.

### Login History Repository

`LoginHistoryRepository.js` owns login-history persistence. Login history and audit logs remain separate responsibilities.

### Security utility

`utils/security/client-info.js` extracts request-level client information such as `req.ip` and the `User-Agent` header. Device/browser/OS parsing can be expanded in Session Management.

## User Enumeration Protection

Unknown users and wrong passwords must not reveal whether an email exists. The canonical credential failure message is:

```text
Invalid email or password
```

Failed login attempts should still be recorded in login history where appropriate.

## Account Lock Policy

Canonical Lesson-10 baseline:

```text
Maximum failed attempts = 5
Lock duration           = 15 minutes
```

The User fields are:

```text
failedLoginAttempts
lockUntil
```

Successful authentication resets the failed-attempt counter and clears `lockUntil`.

Brute-force/rate-limit hardening is intentionally deferred to the dedicated Rate Limiting lesson.

## JWT contract

The access-token payload remains minimal:

```json
{
  "sub": "userId",
  "sid": "sessionId",
  "rid": "roleId",
  "iat": "timestamp",
  "exp": "timestamp"
}
```

Do not put passwords, full user objects, unnecessary personal data, or large permission arrays into JWTs.

Access and refresh tokens use separate secrets. JWT generation remains centralized in `utils/jwt/jwt.service.js`.

## Session design baseline

Every successful login creates a device-specific Session. Web, mobile, and other clients must not share one refresh token.

```text
User
├── Session A → Refresh Token A
├── Session B → Refresh Token B
└── Session C → Refresh Token C
```

Lesson 10 establishes the session foundation. Full rotation, token-family tracking, reuse detection, revocation, and session-management APIs belong to Lesson 12.

## Refresh-token storage

Refresh tokens must never be stored as plain text in MongoDB. Lesson 10 hashes the refresh token with SHA-256 before storing it in `Session.refreshTokenHash`.

## Secure response contract

JSON response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "...",
    "user": {
      "id": "...",
      "firstName": "...",
      "lastName": "...",
      "email": "...",
      "role": "..."
    }
  }
}
```

The refresh token is excluded from JSON and sent using an HttpOnly cookie. Production cookies should use `secure: true` under HTTPS and an appropriate `sameSite` policy for the deployment topology.

## Transaction / consistency note

Session creation, login-history persistence, and `lastLogin` update are related state changes. Where atomic consistency is required, MongoDB transaction boundaries should be introduced carefully. JWT generation itself should remain outside unnecessary database transaction work.

## Production-readiness rule for future lessons

Future lessons must:

- preserve Controller → Service → Repository separation;
- use dedicated validators and centralized error handling;
- keep JWT logic centralized;
- keep passwords and refresh tokens out of API responses;
- prefer atomic/idempotent database operations where appropriate;
- include indexes for frequently queried authentication fields;
- explain security and scalability implications;
- explicitly call out any correction to an earlier lesson instead of silently changing the architecture;
- provide exact file paths before implementation code;
- provide implementation in sequential steps;
- include integration/testing scenarios and an architect-level challenge.
