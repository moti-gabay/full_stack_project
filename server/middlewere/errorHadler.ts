import type { ErrorRequestHandler, RequestHandler } from "express";
import { HttpError } from "../utils/utils.ts";
import { z } from "zod";


export const notFound: RequestHandler = (req, res) => {
    res.status(404).json({ error: `Not found : ${req.method}  ${req.path}` })
}

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {

    if (err instanceof HttpError) {
        return res.status(err.status).json({ error: err.message })
    }

    if (err instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: z.flattenError(err) })
    }

    if (err.name === "ValidationError") {
        return res.status(400).json({ error: err.message })
    }

    if (err.name === "CastError") {
        return res.status(400).json({ error: `invalid ${err.path}` })
    }

    if (err.code === 11000) {
        return res.status(409).json({ error: "Already exists" })
    }
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "invalid JSON" })
    }

    console.log(err);

    return res.status(500).json({ error: "server error" })

}