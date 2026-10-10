import express from 'express'
import cookieParser from 'cookie-parser'
const app = express()


app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(cookieParser())

import { adminRouter } from './routes/admin.route.js'
import { userRouter } from './routes/user.routes.js'
import { apiRouter } from './routes/api.router.js'
import { testRouter } from './routes/testing.route.js'

app.use('/api/admin',adminRouter)
app.use('/api/user',userRouter)
app.use('/api/apis',apiRouter)
app.use('/api/test',testRouter)

app.get('/health',(req,res)=>{
    return res.status(200).json({
        message:"Hello"
    })
})


export {app}