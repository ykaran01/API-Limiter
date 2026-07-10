local key = KEYS[1]

local time = tonumber(ARGV[1])
local size = tonumber(ARGV[2])
local value = ARGV[3]
local window = tonumber(ARGV[4])
local limit = tonumber(ARGV[5])

redis.call("ZREMRANGEBYSCORE", key, 0, size)

local count = redis.call("ZCARD", key)

if count >= limit then
    return {0, count}
end

redis.call("ZADD", key, time, value)
redis.call("EXPIRE", key, window)

return {1, count}