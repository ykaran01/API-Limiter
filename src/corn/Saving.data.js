import cron from 'node-cron'
import { client } from '../config/redis.config.js'
import { UserAnalytics } from '../models/ApiUserHistory.js'
import { Analytics } from '../models/ApiHistory.js'

export const task1 = cron.schedule("0 * * * *", async () => {
    try {

        const date = new Date().toISOString().split('T')[0]
        const overallKey = `analytics:overall:${date}`;
        const urlkey = `url:overall:${date}`
        let data = await Analytics.findOne({ date })

        if (!data) {
            data = await Analytics.create({
                date: date
            })
        }

        const totalRequest = await client.hGet(overallKey, 'totalRequests')
        if (totalRequest == null) return
        const successfulRequest = await client.hGet(overallKey, 'sucessfulRequests')
        const blockedRequest = await client.hGet(overallKey, 'bloackedRequests')
        const generalRequest = await client.hGet(overallKey, 'generalRequest')
        const premiumRequest = await client.hGet(overallKey, 'primiumRequest')
        const allUrls = await client.hGetAll(urlkey)
        const ans = Object.entries(allUrls).map(([url, count]) => ({
            url,
            count: Number(count)
        })).sort((a, b) => b.count - a.count).slice(0, 2)
        data.totalRequest = Number(totalRequest || 0);
        data.successfulRequest = Number(successfulRequest || 0);
        data.blockedRequest = Number(blockedRequest || 0);
        data.generalRequest = Number(generalRequest || 0);
        data.premiumRequest = Number(premiumRequest || 0);
        data.allurls = ans
        await data.save()
    } catch (err) {
        console.log(err.message)
    }

})

export const task2 = cron.schedule(" 0 */2 * * *", async () => {
    try {


        const date = new Date().toISOString().split('T')[0]
        const users = await client.sMembers(`users:${date}`)
        for (const keyId of users) {
            const userKey = `analytics:user:${keyId}:${date}`;
            const userurlkey = `url:${keyId}:${date}`
            const totalRequest = await client.hGet(userKey, 'totalRequests')
            const successfulRequest = await client.hGet(userKey, 'sucessfulRequests')
            const blockedRequest = await client.hGet(userKey, 'bloackedRequests')

            const urls = await client.hGetAll(userurlkey)
            const ans = Object.entries(urls).map(([url, count]) => ({
                url,
                count: Number(count)
            })).sort((a, b) => b.count - a.count).slice(0, 2)

            let user = await UserAnalytics.findOne({ $and: [{ apiKey: keyId }, { date: date }] })
            if (!user) {
                user = await UserAnalytics.create({
                    apiKey: keyId,
                    date
                })
            }
            user.totalRequest = Number(totalRequest || 0);
            user.successfulRequest = Number(successfulRequest || 0);
            user.blockedRequest = Number(blockedRequest || 0);
            user.topendpoints = ans;

            await user.save()
        }
        await client.del(`users:${date}`)
    } catch (err) {
        console.log(err.message)
    }


})