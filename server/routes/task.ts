import { Router, type Request, type Response } from "express";
import { TaskModel } from "../model/task.ts";
import { requireAuth } from "../middlewere/requireAuth.ts";
import { idParams } from "../schema/commn.ts";
import { currntUser } from "../middlewere/requireAuth.ts";
import { HttpError } from "../utils/utils.ts";
import { createTaskSchema, updateTaskSchema } from "../schema/task.ts";

export const taskRouter = Router();

taskRouter.use(requireAuth);

taskRouter.get("/", async (req: Request, res: Response) => {
    try {
        const tasks = await TaskModel.find({ userId: currntUser(req)._id });
        res.json(tasks);
    } catch (err: any) {
        throw new Error(err)
    }
});
taskRouter.get("/:id", async (req: Request, res: Response) => {
    const { id } = idParams.parse(req.params);
    try {

        const tasks = await TaskModel.find({ userId: currntUser(req)._id, _id: id });
        res.json(tasks);

    } catch (err: any) {
        throw new Error(err)
    }
});

taskRouter.post("/", async (req: Request, res: Response) => {
    const { title } = createTaskSchema.parse(req.body);

    if (!title) {
        return res.send(" title is required")
    }
    if (!req?.user?._id) {
        return res.json({ error: "login befor " })
    }
    const task = await TaskModel.create({ title, done: false, userId: currntUser(req)._id });
    if (!task) {
        return res.json({ "msg": "server error" })
    }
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
    const { id } = req.params;
    const { user } = req;
    if (!user) {
        return res.json({ error: "user not found" })
    }
    const task = await TaskModel.findById({ _id: id });
    if (!task) {
        return res.status(404).json({ error: "task not found" })
    }
    if (!task.userId.equals(user._id)) {
        return res.status(404).json({ error: "not your task" })
    }
    const deletedTasks = await TaskModel.findByIdAndDelete({ _id: id })
    return res.status(200).json({ "msg": "task deleted !", deletedTasks });
})









