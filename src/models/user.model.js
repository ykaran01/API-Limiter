import mongoose from "mongoose"
import bcrypt from 'bcrypt'

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true,
        index: true
    },
    password: {
        type: String,
        required: true,

    },
    refreshToken: {
        type: String,
    },
    
    info:{
        type:String,
        enum:['General','Premium'],
        default:'General'

    }


}, { timestamps: true })


userSchema.pre("save", async function () {
    if (!this.isModified("password")) return ;
    this.password = await bcrypt.hash(this.password, 10);

});


export const  User = mongoose.model("User", userSchema)