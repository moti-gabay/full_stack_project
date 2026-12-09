// npm run seed:big
// Deletes ALL users and tasks in the LOCAL database and loads data/tasks.json:
// 4 users and 100 tasks over ~10 weeks, for trying paging, the done filter and search.
// In the JSON a task's owner is an email; this script turns it into the user's _id (userId).
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import { hash } from "bcrypt";
import { UserModel } from "../model/user.ts";
import { TaskModel } from "../model/task.ts";

type SeedData = {
    users: { name: string; email: string; role: "user" | "admin" }[];
    tasks: { title: string; owner: string; done: boolean; createdAt: string }[];
};

const uri = process.env.MONGODB_URI;
if (!uri) {
    console.error("MONGODB_URI is missing. Put it in .env");
    process.exit(1);
}
// Never on real data
if (process.env.NODE_ENV === "production") {
    console.error("Refusing to seed: NODE_ENV is production");
    process.exit(1);
}

const data: SeedData = JSON.parse(await readFile(new URL("../data/tasks.json", import.meta.url), "utf8"));

await mongoose.connect(uri);
// Say exactly what is about to be wiped: on Atlas, check this is your dev database
console.log(`Seeding "${mongoose.connection.name}" on ${mongoose.connection.host} from data/tasks.json...`);

await Promise.all([UserModel.deleteMany({}), TaskModel.deleteMany({})]);

// One hash for everyone: bcrypt is slow on purpose, 4 hashes would only add seconds
const password = await hash("12345678", 10);
const users = await UserModel.insertMany(data.users.map((u) => ({ ...u, password })));
const userIdByEmail = new Map(users.map((u) => [u.email, u._id]));

const tasks = await TaskModel.insertMany(
    data.tasks.map((t) => {
        const userId = userIdByEmail.get(t.owner);
        // Fail loudly: a task with a wrong owner would belong to nobody and never show up
        if (!userId) throw new Error(`Unknown owner in tasks.json: ${t.owner}`);
        return { title: t.title, done: t.done, userId, createdAt: new Date(t.createdAt) };
    }),
);

console.log(`Done: ${users.length} users, ${tasks.length} tasks. Password for everyone: 12345678`);
await mongoose.disconnect();