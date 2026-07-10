import { client } from "../config/redis.config.js";
import { ApiError } from "../utils/apiError.utils.js";
import { asyncHandler } from "../utils/asyncHandler.utils.js";
import crypto from "crypto";
import fs from "fs";

const GLIMIT = 20;
const WINDOW = 60;
const PLIMIT = 50;

const luaScript = fs.readFileSync("src/redis/SlidingWindow.lua", "utf8");

const SlidingWindow = asyncHandler(async (req, res, next) => {
    const time = Date.now();

    const { keyId, user } = req.api;

    const size = time - WINDOW * 1000;
    const key = `user:${keyId}`;
    const limit = user.info === "General" ? GLIMIT : PLIMIT;
    const value = `${time}_${crypto.randomUUID()}`;

    const [allowed, count] = await client.eval(luaScript, {
        keys: [key],
        arguments: [
            time.toString(),
            size.toString(),
            value,
            WINDOW.toString(),
            limit.toString(),
        ],
    });

    const date = new Date().toISOString().split("T")[0];

    const overallKey = `analytics:overall:${date}`;
    const userKey = `analytics:user:${keyId}:${date}`;
    const urlkey = `url:overall:${date}`
    const userurlkey = `url:${keyId}:${date}`
    const multi = client.multi();


    multi.hIncrBy(overallKey, "totalRequests", 1);
    multi.hIncrBy(overallKey, "successfulRequests", allowed ? 1 : 0);
    multi.hIncrBy(overallKey, "blockedRequests", allowed ? 0 : 1);
    multi.hIncrBy(urlkey, req.originalUrl, 1);
    multi.hIncrBy(overallKey, 'generalRequest', user.info == 'General' ? 1 : 0)
    multi.hIncrBy(overallKey, 'primiumRequest', user.info == 'General' ? 0 : 1)

    multi.expire(overallKey, 60 * 60 * 24 );

    multi.sAdd(`users:${date}`,userKey)
    
    multi.hIncrBy(userKey, "totalRequests", 1);
    multi.hIncrBy(userKey, "successfulRequests", allowed ? 1 : 0);
    multi.hIncrBy(userKey, "blockedRequests", allowed ? 0 : 1);
    multi.hIncrBy(userurlkey, req.originalUrl, 1);
    multi.expire(userKey, 60 * 60 * 24 * 2);

    await multi.exec();

    if (!allowed) {
        throw new ApiError(429, "Too many requests");
    }

    res.set({
        "RateLimit-Limit": limit,
        "RateLimit-Remaining": limit - count - 1,
        "RateLimit-Reset": WINDOW,
    });

    next();
});

export { SlidingWindow };