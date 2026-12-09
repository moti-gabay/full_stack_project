import express, { type Request, type Response } from "express";
// import { userRouter } from "./routes/users.ts";
import { authRouter } from "./routes/auth.ts";
import cors from "cors"
import cookieParser from "cookie-parser"
import { logger } from "./middlewere/logger.ts";
import { requestID } from "./middlewere/requst-id.ts";
import { taskRouter } from "./routes/task.ts";
import { adminRouter } from "./routes/admin.ts";
import { requireAuth, requireRole } from "./middlewere/requireAuth.ts";
import { errorHandler, notFound } from "./middlewere/errorHadler.ts";
import helmet from "helmet";


export const app = express();


app.use(express.json());
// app.use(logger);
// app.use(requestID)
app.use(cookieParser());
app.use(cors({
    // origin: "*",
    origin: ['http://localhost:3002', 'http://localhost:3000',"https://project-eight-inky-56.vercel.app"],
    methods: 'GET,PUT,POST,DELETE,PATCH',
    credentials: true
}));
app.use(helmet())


app.use("/api/auth", authRouter);
// app.use("/api/users",requireRole("admin"), userRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/admin", requireAuth, requireRole("admin"), adminRouter);

app.get('/health', (req: Request, res: Response) => {
    res.json({ "msg": "server is running" })
});

app.use(notFound);
app.use(errorHandler);


