
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not set");
}

export const config = {
    port: process.env.PORT,
    jwt_secret:process.env.JWT_SECRET,
    mongo_uri:process.env.MONGODB_URI,
    isProd:process.env.IS_PROD
}
export const COOKIE_NAME = 'token'
