import { Router } from "express";
import { verifyuser } from "../middlewares/jwt.middleware.js";
import { generateKey } from "../controllers/api.controllers.js";


export const apiRouter = Router()

apiRouter.use(verifyuser)

apiRouter.post('/getkey',generateKey)