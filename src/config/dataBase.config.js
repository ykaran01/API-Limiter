import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("Database Connected Successfully");
    } catch (err) {
        console.error("Database Connection Failed:", err.message);
        process.exit(1);
    }
};