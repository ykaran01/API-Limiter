import { createClient } from 'redis'


const client = createClient({
    url: process.env.REDIS_URL,
});
client.on("error", (err) => {
    console.log('Redis Error :', err)
})

client.on("connect", () => {
    console.log("Connecting to Redis...")
})

client.on("ready", () => {
    console.log("Redis connection established.")
})
client.on("end", () => {
    console.log("Redis connection closed.");
});

export const clientRedis = async () => {
    try {
        await client.connect()

    } catch (err) {
        console.log(err.message)
         process.exit(1);
    }
}
export { client }
