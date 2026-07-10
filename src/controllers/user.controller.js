import { asyncHandler } from "../utils/asyncHandler.utils.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.utils.js";
import { ApiResponse } from "../utils/apiResponse.util.js";
import { generaeteAccesstokenAndRefrehToken } from "../helper/Hepler.fun.js";
import jwt from 'jsonwebtoken'
import bcrypt from "bcrypt"
import mongoose from "mongoose"


export const registerUser = asyncHandler(async (req, res) => {

    const { name, email, password } = req.body
    let user = await User.findOne({ email: email })
    if (user) {
        throw new ApiError(400, "User is Already present")
    }

 

   
        const newUser = await User.create({
            email,
            name,
            password,
        });
     

        
       
        res.status(200).json(new ApiResponse(200, null, "User created successfully"))
})

export const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email })


    if (!user) {
        throw new ApiError(404, "User do not Found");
    }

    const userpassword = await user.password

    const isPasswordCorrect = await bcrypt.compare(password, userpassword)


    if (!isPasswordCorrect) {
        throw new ApiError(400, "Login Unsuccesfull")
    }

    const cookieOptions = {
        httpOnly: true,
        secure: true,
        sameSite: 'None',
        maxAge: 4 * 24 * 60 * 60 * 1000,
    };
    const accessToken = await generaeteAccesstokenAndRefrehToken.generateaccesToken(user._id)
    const refreshToken = await generaeteAccesstokenAndRefrehToken.generaterefreshToken(user._id)
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });
    let loggedInUser = user.toObject()
    delete loggedInUser.password
    return res
        .status(200)
        .cookie("accessToken", accessToken)
        .cookie("refreshToken", refreshToken)
        .json(
            new ApiResponse(
                200,
                { user: loggedInUser, accessToken, refreshToken },
                "User logged in successfully"
            )
        );
})



export const refresh = asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken

    if (!token) {
        throw new ApiError(404, "token Not Found")
    }
    const { _id } = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET)
    if (!_id) {
        throw new ApiError(402, "Unauthorized")
    }

    const user = await User.findOne({ _id: _id })
    if (!user) {
        throw new ApiError(402, "Unauthorized")
    }

    const accessToken = await generaeteAccesstokenAndRefrehToken.generateaccesToken(user.email, user.isVerified, user._id)

    const cookieOptions = {
        httpOnly: true,
        sameSite: "none",
        secure: true,
    };
    res.status(200).cookie("accessToken", accessToken).json(new ApiResponse(200, null, "token generated sucessfully"))

})

export const logout = asyncHandler(async (req, res) => {
    const { _id } = req.user;
    const user = await User.findByIdAndUpdate(_id, {
        $unset: { refreshToken: 1 }
    }, { new: true });

    if (!user) {
        throw new ApiError(404, "User Not Found");
    }
    const options = {
        sameSite: "none",
        secure: true,
        httpOnly: true
    }
    res.clearCookie("refreshToken").clearCookie("accessToken").status(200).json(new ApiResponse(200, null, "User logged out successfully"));
});

