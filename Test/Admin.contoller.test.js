import { jest, describe, expect, test, beforeEach, afterEach } from "@jest/globals"
import { Analytics } from "../src/models/ApiHistory.js";
import { User } from "../src/models/user.model.js";
import { UserAnalytics } from "../src/models/ApiUserHistory.js";
import { ApiKey } from "../src/models/apikey.models.js";
import { AdminController } from "../src/controllers/admin.contoller.js";

describe("getDashBoardOverview", () => {
    let req;
    let res;
    let next;
    beforeEach(() => {
        req = {},
            next = jest.fn()
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        }
    })
    afterEach(() => {
        jest.restoreAllMocks()
    })

    test("Checking the Testing of the get Analytics", async () => {
        jest.spyOn(Analytics, "findOne").mockReturnValue({
            totalRequest: 100,
            successfulRequest: 80,
            blockedRequest: 20
        });
        jest.spyOn(User, "countDocuments").mockReturnValue(50)
        jest.spyOn(UserAnalytics, "countDocuments").mockReturnValue(20)
        const rate = Number(((80 / 100) * 100).toFixed(2));
        await AdminController.getDashboardOverview(req, res, next)
        expect(res.status).toHaveBeenCalledWith(200)
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            code: 200,

            data: expect.objectContaining({
                totalRequests: 100,
                successfulRequests: 80,
                blockedRequests: 20,
                totalUsers: 50,
                activeUsers: 20,
                successRate: rate,
            }),
            message: "Dashboard overview fetched successfully.",
            success: true
        }))
    })

    test("should return 404 when today's analytics are missing", async () => {
        jest.spyOn(Analytics, "findOne").mockResolvedValue(null);
        jest.spyOn(User, "countDocuments").mockResolvedValue(50);
        jest.spyOn(UserAnalytics, "countDocuments").mockResolvedValue(20);

        await AdminController.getDashboardOverview(req, res, next);

        expect(res.status).toHaveBeenCalledWith(404);

        expect(res.json).toHaveBeenCalledWith({
            message: "No analytics found for today.",
            statusCode: 404,
            success: false
        });

        expect(next).not.toHaveBeenCalled();
    });


})

describe("Get User by Key", () => {
    let req;
    let res;
    let next;
    beforeEach(() => {
        req = {
            params: {
                key: "kky_live_28a2379n.bhdihebyg863thhud"
            }
        }
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        }
        next = jest.fn()
    })
    afterEach(() => {
        jest.restoreAllMocks()
    })
    test("The code will give userInfromation", async () => {
        const userdata = {
            user: {
                name: "karan Kumar Yadav",
                email: "abc@gmail.com",
                info: "General"
            },
            name: "Karan",
            keyId: "28a2379n"
        }
        const query = {
            populate: jest.fn().mockReturnThis(),
            select: jest.fn().mockReturnThis(),
            lean: jest.fn().mockReturnValue(userdata)
        }

        const userSpy = jest.spyOn(ApiKey, "findOne").mockReturnValue(query)


        await AdminController.getUser(req, res, next)
        expect(userSpy).toHaveBeenCalledWith({ keyId: "28a2379n" })

        expect(query.populate).toHaveBeenCalledWith('user', 'name email info')
        expect(query.select).toHaveBeenCalledWith("-key -isActive")
        expect(query.lean).toHaveBeenCalledTimes(1)
        expect(res.status).toHaveBeenCalledWith(200)
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    user: expect.objectContaining({
                        name: "karan Kumar Yadav",
                        email: "abc@gmail.com",
                        info: "General",
                    }),
                    name: "Karan",
                    keyId: "28a2379n"
                }),
                code: 200,
                message: "user data is fetched",

                success: true
            }))
        expect(next).not.toHaveBeenCalled()


    })
    test("Testing When the Key User Does not found", async () => {
        const userdata = null;
        const query = {
            populate: jest.fn().mockReturnThis(),
            select: jest.fn().mockReturnThis(),
            lean: jest.fn().mockReturnValue(userdata)
        };

        const userSpy = jest.spyOn(ApiKey, "findOne").mockReturnValue(query)

        await AdminController.getUser(req, res, next)
        expect(userSpy).toHaveBeenCalledWith({ keyId: "28a2379n" })

        expect(query.populate).toHaveBeenCalledWith('user', 'name email info')
        expect(query.select).toHaveBeenCalledWith("-key -isActive")
        expect(query.lean).toHaveBeenCalledTimes(1)
        expect(res.status).toHaveBeenCalledWith(401)
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                statusCode: 401,
                message: "User did not found",
                success: false
            }))
        expect(next).not.toHaveBeenCalled()
    })
})

describe("Get User By Id ", () => {
    beforeEach(() => {
        req = {
            user: {
                _id: "123hghjs7890haa"
            }
        },
            res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            }
        next = jest.fn()
    })

    afterEach(() => {
        jest.restoreAllMocks()
    })

    test("finding The User By id", async () => {
        const userdata = {
            name: "karan",
            email: "abc@gmail.com",
            info: "General",
        }
        const query = {
            select: jest.fn().mockReturnValue(userdata)
        }
        const spy = jest.spyOn(User, "findOne").mockReturnValue(query)

        await AdminController.getUserbyId(req, res, next)

        expect(spy).toHaveBeenCalledWith({ _id: "123hghjs7890haa" })
        expect(query.select).toHaveBeenCalledWith(" -password  -refreshToken")
        expect(res.status).toHaveBeenCalledWith(200)
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                name: "karan",
                email: "abc@gmail.com",
                info: "General",
            }),
            code:200,
            message:"User fetched Successfully",
            success:true
        }))

        expect(next).not.toHaveBeenCalled()
    })

    test("returns 401 when user is not found",async()=>{
        const query = {
            select:jest.fn().mockReturnValue(null)
        }

        const spy =  jest.spyOn(User,"findOne").mockReturnValue(query)
        await AdminController.getUserbyId(req,res,next);

        expect(spy).toHaveBeenCalledWith({_id:"123hghjs7890haa"})
        expect(query.select).toHaveBeenCalledWith(" -password  -refreshToken")
        expect(res.status).toHaveBeenCalledWith(401)
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            statusCode:401,
            message:"User Not Found",
            success:false,

        }))
        expect(next).not.toHaveBeenCalled()
    })
    
})
 
describe("Get HotestPoint",()=>{
    let req;
    let res;
    let next;
    beforeEach(()=>{
        jest.useFakeTimers().setSystemTime(new Date("2026-10-23T10:00:00Z"))
        req={},
        res={
            status:jest.fn().mockReturnThis(),
            json:jest.fn()
        },
        next = jest.fn()

    })
    afterEach(()=>{
        jest.useRealTimers()
        jest.restoreAllMocks()
    })
    
    test("Testing the hottest point",async()=>{
        const spy = jest.spyOn(Analytics,"find").mockResolvedValue([
            { allurls: [{ url: "/a", count: 5 }, { url: "/b", count: 2 }] },
            { allurls: [{ url: "/a", count: 3 }, { url: "/c", count: 4 }] }
        ]);

        await AdminController.hottestEndPoint(req,res,next)
        expect(spy).toHaveBeenCalledWith({ date: { $gte: "2026-10-16" } });
        expect(res.status).toHaveBeenCalledWith(200)
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            data: [
                    { url: "/a", count: 8 },
                    { url: "/c", count: 4 },
                    { url: "/b", count: 2 }
                ],
            success:true,
            code:200,
            message:'Data feched Sucessfully'
        }))
        expect(next).not.toHaveBeenCalled()
    })
})



