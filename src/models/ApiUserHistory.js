import mongoose, { Schema } from "mongoose";



const userAnalyticsSchema = new Schema(
    {
        apiKey: {
           type:String,
           
        },
        date: {
            type: String, 
            required: true,
            index: true,
        },

        totalRequests: {
            type: Number,
            default: 0,
        },

        blockedRequests: {
            type: Number,
            default: 0,
        },

        successfulRequests: {
            type: Number,
            default: 0,
        },

        topendpoints: [{
            url:{type:String},
            count:{type:Number}
        }],

      
    },
    {
        timestamps: true,
    }
);

export const UserAnalytics = mongoose.model(
    "UserAnalytics",
    userAnalyticsSchema
);