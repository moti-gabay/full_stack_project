import mongoose from "mongoose";
import { config } from "../config.ts";

export async function mongoConntct() {
    try {
        await mongoose.connect(config.mongo_uri || "");
        console.log("mongo conncet");
    } catch (error) {
        console.error("mongo connection failed", error);
        process.exit(1);
    }
}

