import jwt from "jsonwebtoken"
export const generaeteAccesstokenAndRefrehToken = {
    generateaccesToken: async ( _id) => {
        const token = await  jwt.sign(
            {
                "_id": _id
            },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
        )
        return token 
    },
    generaterefreshToken: async (_id) => {
        const token = await jwt.sign(
            {
                "_id": _id
            },
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
        )
        return token
    }
}
