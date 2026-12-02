import "../setup.ts";
import { expect, it, describe, vi, beforeAll } from "vitest"
import request from "supertest";
import { app } from "../../app.ts";
import { TaskModel } from "../../model/task.ts";
import { type Person, signUp } from "../helpers.ts"
import type { Task } from "../../types/types.ts";

let dana: Person;
let avi: Person;

beforeAll(async () => {
    dana = await signUp("Dana")
    avi = await signUp("avi")
})


describe("tasks: create and read", () => {
    it("guest : 401", async () => {
        expect((await request(app).get("/api/tasks")).status).toBe(401)
    });

    it("POST 201 create new task", async () => {
        const res = await dana.agent.post("/api/tasks").send({ title: " Milk ", done: true, userId: avi.id })
        expect(res.status).toBe(201)
        expect(res.body).toMatchObject({ title: "Milk", done: false, userId: dana.id })
    });

    it("POST  without title 400 ", async () => {
        const res = await dana.agent.post("/api/tasks").send({ title: "  " })
        expect(res.status).toBe(400)
        expect(res.body.details.fieldErrors.title).toEqual(["Title is required"])
    });

    it("GET  only mine", async () => {
        await avi.agent.post("/api/task").send({ title: " Avi's " });
        const res = await dana.agent.get("/api/tasks");
        expect(res.body.map((t: { title: string }) => t.title)).toEqual(["Milk"]);
    });



})