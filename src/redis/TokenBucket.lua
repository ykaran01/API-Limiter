
local capacity =  tonumber(ARGV[1])
local fillrate =  tonumber(ARGV[2])

local tokens = tonumber(redis.call('HGET', KEYS[1], 'tokens')) or 10
local last = tonumber(redis.call('HGET', KEYS[1], 'last_refill')) or tonumber(redis.call('TIME')[1])

local duration = tonumber(redis.call('TIME')[1]) - last;
tokens = math.min(capacity,tokens+duration*fillrate);

if token >=1 then
    redis.call('HSET',KEYS[1],'tokens',tokens-1,'last',tonumber(redis.call('TIME')[1]));
    return {1,token}
end
return {1,0}

