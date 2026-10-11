import { client } from "../config/redis.config.js"
import { asyncHandler } from "../utils/asyncHandler.utils.js"
import { ApiError } from "../utils/apiError.utils.js"
import fs from "fs"

const PRATE = 4;
const GRATE = 2;
const CAPACAITY = 5
const luaScript = fs.readFileSync("src/redis/TokenBucket.lua", "utf8")

export const tokenBucket = asyncHandler(async (req, res, next) => {
    const time = Date.now()
    const { keyId, user } = req.api
    const key = `user:${keyId}`
    const limit = user.info === "General" ? GRATE : PRATE

    const [allowed, count] = await client.eval(luaScript, {
        keys: [key],
        arguments: [CAPACAITY, limit]
    })
    const date = new Date().toISOString().split("T")[0];

    const overallKey = `analytics:overall:${date}`;
    const userKey = `analytics:user:${keyId}:${date}`;
    const urlkey = `url:overall:${date}`
    const userurlkey = `url:${keyId}:${date}`

    const multi = await client.multi()

    multi.hIncrBy(overallKey, "totalRequests", 1);
    multi.hIncrBy(overallKey, "successfulRequests", allowed ? 1 : 0);
    multi.hIncrBy(overallKey, "blockedRequests", allowed ? 0 : 1);
    multi.hIncrBy(urlkey, req.originalUrl, 1);
    multi.hIncrBy(overallKey, 'generalRequest', user.info == 'General' ? 1 : 0)
    multi.hIncrBy(overallKey, 'primiumRequest', user.info == 'General' ? 0 : 1)

    multi.expire(overallKey, 60 * 60 * 24);

    multi.sAdd(`users:${date}`, userKey)

    multi.hIncrBy(userKey, "totalRequests", 1);
    multi.hIncrBy(userKey, "successfulRequests", allowed ? 1 : 0);
    multi.hIncrBy(userKey, "blockedRequests", allowed ? 0 : 1);
    multi.hIncrBy(userurlkey, req.originalUrl, 1);
    multi.expire(userKey, 60 * 60 * 24 * 2);
    await multi.exec()

    if (!allowed) {
        res.set("RateLimit-RemainingToken", "0");
        res.set("Retry_after", String(limit))
        res.set("RateLimit_Limit", String(CAPACAITY))
        throw new ApiError(429, "too may request")
    }
    res.set("RateLimit-RemainingToken", String(count))
    res.set("RateLimit_Limit", String(CAPACAITY))
    next()


})