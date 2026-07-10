import { client } from "../config/redis.config.js"


export const logging = async (req, res, next) => {
    const time = Date.now()
    let logs = {
        url: req.originalUrl,
        IP: req.ip,
        apikey:req.api?.keyId,
        user_agent: req.headers["user-agent"],

    }
    
    res.on('finish',async()=>{
        logs.responseTime = Date.now() - time,
        logs.statusCode = res.statusCode,

        console.log(logs)

        const code  = res.statusCode

        await client.incr("analytics:totalrequest")

        if(code>=200 && code<=299)
            await client.incr("analytics:success")
        
        else
             await client.incr("analytics:failed")
        


    })
    next()
    

}