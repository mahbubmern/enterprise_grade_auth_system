import authService from "../../services/auth/auth.service.js";

export const register = async (req, res, next) => {
 try {
   const {
     firstName,
     lastName,
     email,
     password,
   } = req.body;

   const result = await authService.register({
     firstName,
     lastName,
     email,
     password,

     ipAddress:
       req.ip ||
       req.headers["x-forwarded-for"] ||
       null,

     userAgent:
       req.headers["user-agent"] || null,
   });

   return res.status(201).json({
     success: true,
     message:
       "Registration successful. Please verify your email.",
     data: result,
   });
 } catch (error) {
   next(error);
 }
};
