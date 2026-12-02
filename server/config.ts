
export const config = {
    port: process.env.PORT,
    jwt_secret:process.env.JWT_SECRET || "secrt",
    mongo_uri:process.env.MONGODB_URI,
    isProd:process.env.IS_PROD
}
export const COOKIE_NAME = 'token'
