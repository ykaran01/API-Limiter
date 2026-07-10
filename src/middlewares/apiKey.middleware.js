import { ApiKey } from "../models/apikey.models.js";
import { ApiError } from "../utils/apiError.utils.js";
import { asyncHandler } from "../utils/asyncHandler.utils.js";
import bcrypt from 'bcrypt'


export const apiKeyMiddleware = asyncHandler(async (req, res, next) => {

    const key = req.headers['x-api-key'];
   
    if (!key) {
        throw new ApiError(401, "Unauthorized");
    }

    if (!key.startsWith("KKY_live_")) {
        throw new ApiError(401, "Invalid API Key");
    }

    const temp = key.split("_")[2];
    const realkey = temp.split('.')[0]
    
    
    const apidoc = await ApiKey.findOne({ keyId: realkey }).populate('user', 'info');
    

    if (!apidoc)
        throw new ApiError(401, "Unauthorize")


    const isUser = req.user._id === apidoc.user._id.toString()

    
   
    if (  !apidoc.isActive || !isUser)
        throw new ApiError(401, "Unauthorize")
    req.api = apidoc;
     
    next()

})