import { UserAnalytics } from "../models/ApiUserHistory.js";
import { Analytics } from "../models/ApiHistory.js";
import { asyncHandler } from "../utils/asyncHandler.utils.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.utils.js";
import { ApiResponse } from "../utils/apiResponse.util.js";
import { ApiKey } from "../models/apikey.models.js";

export const getDashboardOverview = asyncHandler(async (req, res) => {
    const today = new Date().toISOString().split("T")[0];

    const analytics = await Analytics.findOne({ date: today });

    const totalUsers = await User.countDocuments();

    const activeUsers = await UserAnalytics.countDocuments({
        date: today,
        totalRequests: { $gt: 0 }
    });

    if (!analytics) {
        throw new ApiError(404, "No analytics found for today.");
    }

    const totalRequests = analytics.totalRequest || 0;
    const blockedRequests = analytics.blockedRequest || 0;
    const successfulRequests = analytics.successfulRequest || 0;

    const successRate =
        totalRequests === 0
            ? 0
            : Number(
                ((successfulRequests / totalRequests) * 100).toFixed(2)
            );

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                totalRequests,
                successfulRequests,
                blockedRequests,
                totalUsers,
                activeUsers,
                successRate,
            },
            "Dashboard overview fetched successfully."
        )
    );
});

export const getChartData = asyncHandler(async (req, res) => {

    const chartData = await Analytics.find().sort({ date: -1 }).limit(Number(req.query?.days) || 7)
    res.status(200).json(new ApiResponse(200, chartData, 'The data detched Successfully'))

})

export const getTopUsers = asyncHandler(async (req, res) => {
    const data = await UserAnalytics.aggregate([
        {
            $group: {
                _id: '$apikey',
                totalRequest: { $sum: "$totalRequest" }

            }
        }, {
            $sort: { totalRequest: -1 }
        },
        {
            $limit: 10
        }
    ]);
    res.status(200).json(new ApiResponse(200, data, "data of the users"))
})

export const hottestEndPoint = asyncHandler(async (req, res) => {
    const pastsevenday = new Date()
    pastsevenday.setDate(pastsevenday.getDate() - 7)

    const actual = pastsevenday.toISOString().split("T")[0];
    const data = await Analytics.find({ date: { $gte: actual } })
    if (data.length == 0) {
        throw new ApiError(404, "Data not found")
    }

    const map = new Map()

    data.forEach(day => {
        day.allurls.forEach(endpoint => {
            map.set(endpoint.url,
                (map.get(endpoint.url) || 0) + endpoint.count
            )
        })
    });
    const topEndpoints = [...map.entries()]
        .map(([url, count]) => ({ url, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
    res.status(200).json(new ApiResponse(200, topEndpoints, 'Data feched Sucessfully'))
})

export const getUser = asyncHandler(async (req, res) => {
    const { key } = req.params

    if (!key) {
        throw new ApiError(404, 'Api key is not present')
    }
    const temp = key.split("_")[2];
    const realkey = temp.split('.')[0]

    const user = await ApiKey.findOne({ keyId: realkey }).populate('user', 'name email info').select('-key -isActive').lean()
    if (!user) {
        throw new ApiError(401, 'User did not found')
    }
    res.status(200).json(new ApiResponse(200, user, 'user data is fetched'))

})

export const getUserbyId = asyncHandler(async (req, res) => {
    const { _id } = req.user

    const user = await User.findOne({ _id: _id }).select(" -password  -refreshToken")
    if (!user) {
        throw new ApiError(401, "User Not Found")
    }

    res.status(200).json(new ApiResponse(200, user, "User fetched Successfully"))
})

export const  AdminController = {
    getDashboardOverview ,
    getChartData,
    getTopUsers,
    hottestEndPoint,
    getUser,
    getUserbyId
}