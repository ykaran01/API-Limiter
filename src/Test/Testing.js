import { asyncHandler } from "../utils/asyncHandler.utils.js";
import { ApiError } from "../utils/apiError.utils.js";

export const testingOne = asyncHandler(async(req,res)=>{
    res.status(200).json({
    success: true,
    message: "Sliding Window",
    timestamp: new Date().toISOString()
});
})
export const testingtwo = asyncHandler(async(req,res)=>{
    res.status(200).json({
    success: true,
    message: "Fixed Window",
    timestamp: new Date().toISOString()
});
})
