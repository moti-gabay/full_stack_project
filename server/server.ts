import { app } from "./app.ts";
import "./db/db.ts";
import { config } from "./config.ts";
import { mongoConntct } from "./db/db.ts";


const PORT = config.port || 3001;



await mongoConntct();

app.listen(PORT, () => {
    console.log("setver is running on port", PORT);
})