import express from "express";

import { register } from "../../controllers/auth/authController.js";

import { registerValidator } from "../../validators/auth/register.validator.js";

import { validateRequest } from "../../middlewares/validateRequest.js";

const router = express.Router();

router.post("/register", registerValidator, validateRequest, register);

export default router;
