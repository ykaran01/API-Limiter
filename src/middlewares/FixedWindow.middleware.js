import { client } from "../config/redis.config.js";
import { ApiError } from "../utils/apiError.utils.js";
import { asyncHandler } from "../utils/asyncHandler.utils.js";
import fs from "fs";

const GLIMIT = 20;
const PLIMIT = 100;
const WINDOW = 60;

const luaScript = fs.readFileSync("src/redis/FixedWindow.lua", "utf8");

export const FixedWindow = asyncHandler(async (req, res, next) => {
    const { keyId, user } = req.api;

    const key = `api:${keyId}`;
    const limit = user.info === "General" ? GLIMIT : PLIMIT;

    const [allowed, count] = await client.eval(luaScript, {
        keys: [key],
        arguments: [limit.toString(), WINDOW.toString()],
    });


    const date = new Date().toISOString().split("T")[0];

    const overallKey = `analytics:overall:${date}`;
    const userKey = `analytics:user:${keyId}:${date}`;
    const urlkey = `url:overall:${date}`
    const userurlkey = `url:${keyId}:${date}`

   const multi = client.multi()
    multi.hIncrBy(overallKey, "totalRequests", 1);
    multi.hIncrBy(overallKey, "successfulRequests", allowed ? 1 : 0);
    multi.hIncrBy(overallKey, "blockedRequests", allowed ? 0 : 1);
    multi.hIncrBy(urlkey, req.originalUrl, 1);
    multi.hIncrBy(overallKey, 'generalRequest', user.info == 'General' ? 1 : 0)
    multi.hIncrBy(overallKey, 'primiumRequest', user.info == 'General' ? 0 : 1)
    

    multi.expire(overallKey, 60 * 60 * 24 );

    multi.sAdd(`users:${date}`,keyId)

    multi.hIncrBy(userKey, "totalRequests", 1);
    multi.hIncrBy(userKey, "successfulRequests", allowed ? 1 : 0);
    multi.hIncrBy(userKey, "blockedRequests", allowed ? 0 : 1);
    multi.hIncrBy(userurlkey, req.originalUrl, 1);

    multi.expire(`users:${date}`,60 * 60 * 24 )
    multi.expire(userKey, 60 * 60 * 24 );

    await multi.exec()

    if (!allowed) {
        const ttl = await client.ttl(key);

        res.set("Retry-After", ttl > 0 ? ttl : WINDOW);

        throw new ApiError(429, "Too many requests");
    }
    res.set({
        "RateLimit-Limit": limit,
        "RateLimit-Remaining": limit - count - 1,
        "RateLimit-Reset": WINDOW,
    });

    next();
});