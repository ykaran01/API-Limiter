import { Router } from "express";
import { loginUser, logout, refresh, registerUser } from "../controllers/user.controller.js";
import { verifyAdmin, verifyuser } from "../middlewares/jwt.middleware.js";

export const userRouter  = Router()

userRouter.post('/signup',registerUser)
userRouter.post('/login',loginUser)
userRouter.post('/refresh',refresh)
userRouter.use(verifyuser)

userRouter.get('/logout',logout)
