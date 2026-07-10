import { Router } from "express";
import { verifyuser } from "../middlewares/jwt.middleware.js";
import { apiKeyMiddleware } from "../middlewares/apiKey.middleware.js";
import { logging } from "../middlewares/logging.middleware.js";
import { SlidingWindow } from "../middlewares/SlidingWindow.middleware.js";
import { testingOne, testingtwo } from "../Test/Testing.js";
import { FixedWindow } from "../middlewares/FixedWindow.middleware.js";
export const testRouter = Router()

testRouter.use(verifyuser)
testRouter.use(apiKeyMiddleware)
testRouter.use(logging)
testRouter.get('/test1',SlidingWindow,testingOne)
testRouter.get('/test2',FixedWindow,testingtwo)