import { connectDB } from "./src/config/dataBase.config.js";
import { app } from "./src/app.js";
import { clientRedis } from "./src/config/redis.config.js";
import { task1, task2 } from './src/corn/Saving.data.js'
import dotenv from 'dotenv'
dotenv.config()
const startServer = async () => {
    try {
        await connectDB()
        await clientRedis()
        task1.start()
        task2.start()
        const PORT = process.env.PORT || 5000

        app.listen(PORT, () => {
            console.log("Server Is Running ")
        })
    } catch (err) {
        console.error(err.message)
        process.exit(1)
    }

}

startServer()




