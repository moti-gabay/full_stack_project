import { Router, type Request, type Response } from "express";
import { TaskModel } from "../model/task.ts";
import { requireAuth } from "../middlewere/requireAuth.ts";
import { idParams } from "../schema/commn.ts";
import { currntUser } from "../middlewere/requireAuth.ts";
import { HttpError } from "../utils/utils.ts";
import { createTaskSchema, listQuirySchema, updateTaskSchema } from "../schema/task.ts";
import { DEFAULT_LIMIT, MAX_LIMIT, readSearch, toPositiveInt, escapeRegex } from "../utils/page.ts";

export const taskRouter = Router();

taskRouter.use(requireAuth);

taskRouter.get("/", async (req: Request, res: Response) => {
    const limit = Math.min(toPositiveInt(req.query.limit, DEFAULT_LIMIT), MAX_LIMIT);
    const { done } = listQuirySchema.parse({done:req.query.done});
    const page = toPositiveInt(req.query.page, 1);
    const q = readSearch(req.query.q);
    const filter = {
        userId: currntUser(req)._id,
        ...(done !== undefined) && { done },
        ...(q && { title: { $regex: escapeRegex(q), $options: "i" } }),
    }

    const tasks = await TaskModel.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
    res.json(tasks);
});

taskRouter.get("/:id", async (req: Request, res: Response) => {
    const { id } = idParams.parse(req.params);
    const task = await TaskModel.findOne({ userId: currntUser(req)._id, _id: id });
    if (!task) {
        throw new HttpError(404, "Task is not found")
    }
    res.json(task);
});

taskRouter.post("/", async (req: Request, res: Response) => {
    const { title } = createTaskSchema.parse(req.body);
    const task = await TaskModel.create({ title, done: false, userId: currntUser(req)._id });
    return res.status(201).json(task)
});

taskRouter.put("/:id", async (req: Request, res: Response) => {
    const { id } = idParams.parse(req.params);
    const changes = updateTaskSchema.parse(req.body);

    const updateTask = await TaskModel.findOneAndUpdate(
        { _id: id, userId: currntUser(req)._id },
        changes,
        { returnDocument: "after", runValidators: true }
    )
    if (!updateTask) {
        throw new HttpError(404, "Task is not found")
    }
    return res.status(200).json({ "msg": "task is updated !", updateTask });
})

taskRouter.delete("/:id", async (req, res) => {
    const { id } = idParams.parse(req.params);
    const deletedTasks = await TaskModel.findOneAndDelete({ _id: id, userId: currntUser(req)._id });
    if (!deletedTasks) {
        throw new HttpError(404, "Task is not found")
    }
    return res.status(200).json({ "msg": "task deleted !", deletedTasks });
})









