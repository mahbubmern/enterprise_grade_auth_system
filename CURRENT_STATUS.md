# Current Project Status

## Project

Enterprise Alert Management System

## Current Focus

Enterprise-grade Authentication and Authorization System

## Technology

MERN

- MongoDB
- Express
- React
- Node.js

Supporting:

- Mongoose
- JWT
- bcrypt
- Socket.IO
- Redis
- BullMQ
- Redux Toolkit
- Axios
- Tailwind CSS
- Docker
- Nginx

---

# Learning Status

The user is following a lesson-by-lesson implementation approach.

The user completes the homework before moving to the next lesson.

Do NOT restart previously completed lessons unless explicitly requested.

---

# Completed Lessons

## Lesson 1

Covered the foundation of enterprise Authentication and Authorization.

Topics:

- Authentication
- Authorization
- Enterprise architecture concepts
- Separation of responsibilities

Status:

COMPLETED

---

## Lesson 2

Covered the core enterprise authentication architecture.

Status:

COMPLETED

---

## Lesson 3

Covered major enterprise authentication components.

Status:

COMPLETED

---

## Lesson 4

Covered Authentication Database Architecture.

Collections discussed:

- users
- roles
- permissions
- sessions
- refresh_tokens / refresh-token related storage
- login_histories
- audit_logs
- password_reset_tokens
- email_verification_tokens

Important principle:

One Collection = One Responsibility.

Status:

COMPLETED

---

## Lesson 5

Covered Enterprise User Schema.

User fields discussed:

- firstName
- lastName
- email
- password
- role
- status
- isEmailVerified
- lastLogin
- failedLoginAttempts
- lockUntil
- createdAt
- updatedAt

Also covered:

- timestamps
- trim
- validation
- email normalization
- unique indexes
- select:false for password
- ObjectId references
- virtual fullName
- static methods
- instance methods
- account lock logic

Status:

COMPLETED

---

## Lesson 6

Covered Enterprise RBAC.

Concepts:

Authentication:

Who are you?

Authorization:

What are you allowed to do?

Architecture:

User
↓
Role
↓
Permission
↓
Authorization Middleware
↓
Controller

Covered:

- Role Schema
- Permission Schema
- Role-Permission relationship
- Dynamic permissions
- Permission naming convention
- hasPermission()
- findByName()
- wildcard permission concept

Status:

COMPLETED

---

## Lesson 7

Covered Database Seeder.

Seeder architecture:

seeders/
permissions.js
permissionSeeder.js
roleSeeder.js
adminSeeder.js
runSeeder.js

Important concept:

Idempotent Seeder

Preferred pattern:

updateOne(..., { upsert: true })

instead of blindly using create().

Seeder order:

Permissions
↓
Roles
↓
Admin

Status:

COMPLETED

---

## Lesson 8

Covered Validation Layer and Clean Architecture.

Architecture:

Client
↓
Route
↓
Validation Middleware
↓
Authentication Middleware
↓
Authorization Middleware
↓
Controller
↓
Service
↓
Repository
↓
MongoDB

Covered:

- express-validator
- reusable validators
- validateRequest middleware
- request sanitization
- validation error format
- custom validators
- validation vs business logic

Status:

COMPLETED

---

## Lesson 9

Covered Enterprise User Registration.

Registration flow:

Client
↓
Validation
↓
Controller
↓
AuthService
↓
UserRepository
↓
MongoDB

Business flow:

Check duplicate email
↓
Hash password
↓
Find default role
↓
Create user
↓
Audit log
↓
Response

Covered:

- Controller
- Service
- Repository
- DTO concept
- duplicate email
- bcrypt
- default role
- clean response
- separation of responsibilities

Status:

COMPLETED

---

## Lesson 10

Covered Enterprise Login.

Login flow:

Client
↓
Validation
↓
Controller
↓
AuthService
↓
Find User
↓
Check Status
↓
Check Lock
↓
Compare Password
↓
Update Failed Attempts
↓
Generate Tokens
↓
Create Session
↓
Create Login History
↓
Update Last Login
↓
Response

Covered:

- generic invalid credentials message
- user enumeration protection
- account status
- email verification
- account lock
- failed login attempts
- bcrypt.compare
- access token
- refresh token
- session concept
- login history
- lastLogin

Security rule:

Never return password.

Status:

COMPLETED

---

## Lesson 11

Covered Enterprise JWT Authentication and Authentication Middleware.

JWT payload design:

{
sub: userId,
sid: sessionId,
rid: roleId,
iat: timestamp,
exp: timestamp
}

Important principle:

JWT payload must remain small.

Never put:

- password
- unnecessary personal data
- large user objects

inside JWT.

Covered:

- Access Token
- Refresh Token
- separate access/refresh secrets
- JWT service
- JWT generation
- JWT verification
- Authorization header
- Bearer token
- Authentication middleware
- req.user
- protected routes
- token expiration
- deleted user check
- suspended user check

Expected middleware flow:

Request
↓
Authorization Header
↓
Bearer Token
↓
Verify JWT
↓
Load User
↓
Check User Status
↓
Attach req.user
↓
next()

Status:

COMPLETED

---

# Current Lesson

## Lesson 12

NOT YET COMPLETED.

This is the next lesson to teach.

Title:

Enterprise Refresh Token Rotation & Session Management

---

# Lesson 12 Expected Topics

Teach the following in a practical, production-oriented way:

1. Production Session Schema
2. Refresh Token Hashing
3. Refresh Token Rotation
4. Refresh Token Storage
5. Session Creation
6. Multi-device Sessions
7. Single-device Logout
8. Logout All Devices
9. Session Revocation
10. Token Expiration
11. Refresh Token Reuse Detection
12. Token Family Concept
13. Stolen Refresh Token Detection
14. Session cleanup
15. Secure HttpOnly cookie handling
16. Refresh endpoint
17. Logout endpoint
18. Session listing endpoint
19. Revoke session endpoint

The lesson should include:

- Architecture explanation
- Database schema
- Service layer
- Repository layer
- Controller
- Route
- Middleware where needed
- Token hashing
- Rotation algorithm
- Practical code
- Security explanation
- Homework
- Architect challenge

---

# Important Implementation State

The previous lessons were taught as architecture and implementation exercises.

When continuing:

Do not assume that every code snippet from earlier lessons is already integrated into one perfectly runnable repository.

Instead:

- Preserve the architectural decisions.
- If an earlier snippet needs correction for production readiness, explicitly explain the correction.
- Do not silently introduce contradictory architecture.
- Keep naming consistent.
- Prefer one canonical implementation from this point forward.

---

# Current Authentication Flow

Current conceptual flow:

Registration:

Client
↓
Validation
↓
Controller
↓
AuthService
↓
UserRepository
↓
MongoDB

Login:

Client
↓
Validation
↓
Controller
↓
AuthService
↓
UserRepository
↓
Password verification
↓
Token generation
↓
Session creation
↓
Login history
↓
Response

Protected API:

Client
↓
Access Token
↓
Authentication Middleware
↓
JWT Verification
↓
User Lookup
↓
req.user
↓
Authorization Middleware
↓
Controller

---

# Next Major Milestones

After Lesson 12:

Lesson 13

- Logout and Session Revocation

Lesson 14

- Authorization Middleware

Lesson 15

- Dynamic Permission System

Lesson 16

- Role Management APIs

Lesson 17

- Permission Management APIs

Lesson 18

- Audit Logging

Lesson 19

- Login History & Security Monitoring

Lesson 20

- Email Verification

Lesson 21

- Password Reset

Lesson 22

- Rate Limiting and Brute Force Protection

Lesson 23

- MFA / 2FA

Lesson 24

- Redis-based session/permission optimization

Lesson 25

- Socket.IO Authentication

Lesson 26

- Socket.IO Authorization

Lesson 27

- Real-time Notification Security

Lesson 28

- API Security Hardening

Lesson 29

- Testing Authentication

Lesson 30

- Integration Testing

Lesson 31

- Security Testing

Lesson 32

- Docker/Production Deployment

Lesson 33

- Nginx/API Gateway

Lesson 34

- Observability

Lesson 35

- Enterprise Production Architecture

The exact lesson ordering can be adjusted if architectural dependencies require it.

---

# User Learning Preference

The user wants:

- lesson-by-lesson progression
- practical code
- explanations of why each technology/pattern is used
- enterprise-level architecture
- real-world examples
- homework after each lesson
- architect-level challenges
- no unnecessary repetition
- continuation from the previous lesson

The user has been successfully completing homework and requesting the next lesson.

---

# Resume Instruction

When these files are loaded into a new chat:

Start by briefly acknowledging the current state.

Then continue directly with:

# Lesson-12

# Enterprise Refresh Token Rotation & Session Management

Do not restart from Lesson 1.


# Lesson 10 — Production Implementation Completed

Lesson 10 is fully completed, including the production-oriented implementation baseline used for future lessons.

## Canonical Login implementation

Endpoint:

```text
POST /api/v1/auth/login
```

Flow:

```text
Request
↓
login.validator.js
↓
validateRequest
↓
auth.controller.js
↓
auth.service.js
↓
UserRepository
↓
Password comparison
↓
Account policy checks
↓
Session ID generation
↓
JWT generation
↓
Session creation
↓
Login history
↓
Last login update
↓
Secure response
```

## Lesson 10 implementation decisions

### Validation

Login validation is separated into:

```text
src/validators/auth/login.validator.js
```

Email is trimmed/normalized and password is required. Credential validation failures use the generic credential-error wording.

### User lookup

The canonical login repository method is:

```text
UserRepository.findByEmailWithPassword(email)
```

Because `User.password` is `select: false`, this method explicitly selects the password for bcrypt comparison.

### Generic credential error

Unknown email and incorrect password must not expose whether the account exists.

Canonical message:

```text
Invalid email or password
```

### Account policy checks

Login checks, in order:

1. User existence
2. Account status
3. Email verification
4. Account lock
5. Password verification

### Failed login policy

```text
5 failed password attempts
        ↓
15-minute temporary lock
```

On successful login:

```text
failedLoginAttempts = 0
lockUntil = null
```

### Client metadata

Client information is captured from Express request data:

```text
req.ip
req.get("user-agent")
```

Canonical utility:

```text
src/utils/security/client-info.js
```

Nginx/reverse-proxy deployments must configure Express proxy trust correctly before relying on forwarded client IP addresses.

### JWT

Lesson 11 JWT conventions are preserved. The canonical minimal payload is:

```json
{
  "sub": "userId",
  "sid": "sessionId",
  "rid": "roleId",
  "iat": "timestamp",
  "exp": "timestamp"
}
```

No password, full user object, or unnecessary personal data is placed in JWTs.

### Session foundation

Each successful login receives a unique Session ObjectId and its own refresh token.

```text
Web      → Session A → Refresh Token A
Mobile   → Session B → Refresh Token B
Laptop   → Session C → Refresh Token C
```

Different devices must not share one refresh token.

### Refresh token storage

The refresh token is hashed with SHA-256 before persistence:

```text
refreshToken
↓
SHA-256
↓
Session.refreshTokenHash
```

Plain refresh tokens are never stored in MongoDB.

### Login History

A separate `LoginHistory` collection records successful and relevant failed login events with fields such as:

```text
userId
email
status
loginTime
ipAddress
userAgent
browser
operatingSystem
failureReason
```

Login History and Audit Log remain separate concepts.

### Secure response

Access token and safe user information are returned in JSON.

Refresh token is excluded from JSON and sent as an HttpOnly cookie.

### Controller/service boundary

Controller remains thin. All authentication business logic stays in `auth.service.js`.

### Repository boundary

MongoDB operations remain in repositories. Repositories do not generate JWTs, decide authentication policy, or return HTTP responses.

## Lesson 10 canonical files

```text
src/controllers/auth/auth.controller.js
src/models/Session.js
src/models/LoginHistory.js
src/repositories/UserRepository.js
src/repositories/SessionRepository.js
src/repositories/LoginHistoryRepository.js
src/services/auth/auth.service.js
src/services/auth/session.service.js
src/validators/auth/login.validator.js
src/utils/password/password.service.js
src/utils/jwt/jwt.service.js
src/utils/security/client-info.js
```

## Lesson 10 test scenarios completed

The implementation must be verified against these scenarios:

1. User does not exist
2. Wrong password
3. Account inactive
4. Email not verified
5. Account locked
6. Successful login

## Deferred to later lessons

Lesson 10 deliberately establishes the foundation without silently absorbing future lesson complexity.

Deferred items include:

- Refresh Token Rotation
- Token Family
- Refresh Token Reuse Detection
- Stolen Refresh Token Detection
- Session Revocation
- Logout / Logout All Devices
- Session Listing
- Session Revoke API
- Rate Limiting / Brute Force Protection
- MFA / 2FA
- Redis-based optimization

These must be implemented in their planned lessons and integrated without breaking the Lesson-10 contract.

## Current course position

Lessons 1–11 are completed/covered.

Next lesson:

```text
Lesson 12 — Enterprise Refresh Token Rotation & Session Management
```

Do not restart Lesson 10 or earlier lessons in a new chat when this file is supplied. Use this section as the canonical implementation memory.
