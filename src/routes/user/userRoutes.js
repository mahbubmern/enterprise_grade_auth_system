import express from "express";
import authenticate
  from "../../middlewares/authentication.middleware.js";

import profile
  from "../../controllers/users/usersController.js";



const router = express.Router();

//get profile
router.get("/profile", authenticate, profile);


export default router;
