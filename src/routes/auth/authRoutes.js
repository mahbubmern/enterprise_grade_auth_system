import express from "express";

import { login, register } from "../../controllers/auth/authController.js";

import { registerValidator } from "../../validators/auth/register.validator.js";

import { validateRequest } from "../../middlewares/validateRequest.js";
import { loginValidator } from "../../validators/auth/login.validator.js";

const router = express.Router();

router.post("/register", registerValidator, validateRequest, register);
router.post("/login", loginValidator, validateRequest, login);

export default router;
