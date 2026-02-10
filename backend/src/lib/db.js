import fs from "node:fs/promises";
import path from "node:path";
const dbPath = path.join(process.cwd(), "db.json");
export async function readDb() {
    const raw = await fs.readFile(dbPath, "utf8");
    const parsed = JSON.parse(raw);
    return {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        applications: Array.isArray(parsed.applications)
            ? parsed.applications
            : [],
    };
}
export async function writeDb(next) {
    // Pretty printed for easy debugging in a take-home project.
    await fs.writeFile(dbPath, JSON.stringify(next, null, 2), "utf8");
}
//# sourceMappingURL=db.js.map