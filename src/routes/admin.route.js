import { Router } from "express";
import { verifyAdmin ,verifyuser } from "../middlewares/jwt.middleware.js";
import { getChartData, getDashboardOverview, getTopUsers, getUser, hottestEndPoint } from "../controllers/admin.contoller.js";

export const adminRouter = Router()

adminRouter.use(verifyuser)
adminRouter.use(verifyAdmin)

adminRouter.get('/overview',getDashboardOverview)
adminRouter.get('/chart',getChartData)
adminRouter.get('/topuser',getTopUsers)
adminRouter.get('/endpoint',hottestEndPoint)
adminRouter.get('/:key/user',getUser)