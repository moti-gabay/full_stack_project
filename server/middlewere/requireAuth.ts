import { type Request, type Response, type NextFunction, type RequestHandler } from "express"
import { UserModel } from "../model/user.ts";
import { COOKIE_NAME } from "../routes/auth.ts"
import { verifyToken } from "../utils/utils.ts";
import type { TokenPayload, User } from "../types/types.ts";
import type { Role } from "../schema/user.ts";

function getToken(req: Request) {
    const fromCookie = req.cookies?.[COOKIE_NAME];
    if (fromCookie) {
        return fromCookie;
    }

    const header = req.get('authorzation');
    if (header?.startsWith("Bearer ")) {
        return header.slice(7);
    }
    return null;
}

export const requireAuth: RequestHandler = async (req, res, next) => {
    const token = getToken(req);
    if (!token) {
        res.status(401).json({ error: "not logged in" });
        return;
    }
    let payload: TokenPayload;
    try {
        payload = verifyToken(token);
    } catch (error) {
        const code = error instanceof Error && error.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "INVALID_TOKEN";
        res.status(401).json({ error: "invalide or expierd token", code });
        return;
    }
    const user = await UserModel.findById(payload.userId);
    if (!user) {
        res.status(401).json({ error: "invalide token" });
        return;
    }
    req.user = user;
    next();
}

export function requireRole(...allowed: Role[]): RequestHandler {
    return (req, res, next) => {
        const user = req.user;
        if (!user) {
            next(new Error("requirdRole() use without requirdAuth"))
            return;
        }
        if (!allowed.includes(user.role)) {
            res.status(403).json({ error: "Forbidden" })
            return;
        }
        next();
    }

}

export function currntUser(req: Request): User {
    if (!req.user) {
        throw new Error("currntuser() called without requireAuth")
    }
    return req.user;
}