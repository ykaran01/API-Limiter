import { ApiKey } from "../models/apikey.models.js";
import { asyncHandler } from "../utils/asyncHandler.utils.js";
import { User } from '../models/user.model.js'
import { ApiError } from "../utils/apiError.utils.js";
import crypto from 'crypto'
import { ApiResponse } from "../utils/apiResponse.util.js";
import { client } from '../config/redis.config.js'

export const generateKey = asyncHandler(async (req, res) => {
    const { _id } = req.user
    const { name } = req.body
    if (!name?.trim()) {
        throw new ApiError(400, "Name is required");
    }
    const user = await User.findById(_id);
    if (!user)
        throw new ApiError(404, "User Not Found");

    const keyId = crypto.randomUUID()
    const key = `KKY_live_${keyId}.${crypto.randomBytes(32).toString("hex")}`

    const apidoc = await ApiKey.create({
        user: _id,
        key: key,
        name: name,
        keyId: keyId
    })
    if (!apidoc)
        throw new ApiError(500, "Server Error")
    res.status(201).json(new ApiResponse(201, { apikey: key }, "APi Key Craeted Succesfully"))

})

export const getdatab = async () => {
    const total = await client.get('analytics:totalrequest')
    const success = await client.get('analytics:sucess')
    const failed = await client.get('analytics:failed')
    const data = {}
    data.total = (total == null) ? 0 : total,
        data.sucess = (success == null) ? 0 : success,
        data.failed = (failed == null) ? 0 : failed,
        res.status(200).json(new ApiResponse(200, data, "Data Fetched successfully"))
} 