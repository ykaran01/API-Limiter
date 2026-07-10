import mongoose from "mongoose"

const APIAnalytics = new mongoose.Schema({
    Date: {
        type: String,
        require: true,
        index: true

    },
    totalRequest: {
        type: Number,
        default: 0
    },
    blockedRequest: {
        type: Number,
        default: 0
    },
    successfulRequest: {
        type: Number,
        default: 0
    },
    genrealRequest: {
        type: Number,
        default: 0
    },
    premiumRequest: {
        type: Number,
        default: 0
    },
    allurls: [
        {
            url: String,
            count: Number
        }

    ]


}, { timestamps: true })

export const Analytics = mongoose.model('Analytics', APIAnalytics) 