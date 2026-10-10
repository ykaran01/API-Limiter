import jwt from 'jsonwebtoken'
import { asyncHandler } from '../utils/asyncHandler.utils.js'
import { ApiError } from '../utils/apiError.utils.js';
import { User } from '../models/user.model.js';
export const verifyuser = asyncHandler(async (req, res, next) => {

    const token = req.cookies?.accessToken;
    if (!token) {
        throw new ApiError(401, "Unauthorized")

    }

    const user = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
    if (!user) {
        throw new ApiError(401, "Unauthorized")

    }
    req.user = user
    next()
})

export const verifyAdmin = asyncHandler(async (req, res, next) => {
    if (!req.user) {
        throw new ApiError(401, "Unauthorized");
    }

    const user = await User.findById(req.user._id).select("email");

    if (!user) {
        throw new ApiError(401, "User not found");
    }

    if (user.email !== process.env.ADMIN_EMAIL) {
        throw new ApiError(403, "Access denied. Admins only.");
    }

    next();
});