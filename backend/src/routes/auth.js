import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { readDb, writeDb } from "../lib/db.js";
function normalizeEmail(email) {
    return email.trim().toLowerCase();
}
export async function authRoutes(fastify) {
    fastify.post("/register", async (request, reply) => {
        const { email, password } = request.body;
        if (typeof email !== "string" || typeof password !== "string") {
            return reply.status(400).send({ error: "email and password are required" });
        }
        if (password.length < 6) {
            return reply.status(400).send({ error: "password must be at least 6 characters" });
        }
        const emailNorm = normalizeEmail(email);
        const db = await readDb();
        const existing = db.users.find((u) => normalizeEmail(u.email) === emailNorm);
        if (existing) {
            return reply.status(409).send({ error: "email already registered" });
        }
        const passwordHash = await bcrypt.hash(password, 10);
        const user = { id: crypto.randomUUID(), email: emailNorm, passwordHash, resumeText: "" };
        db.users.push(user);
        await writeDb(db);
        const token = fastify.jwt.sign({ sub: user.id, email: user.email });
        return reply.send({ token, user: { id: user.id, email: user.email } });
    });
    fastify.post("/login", async (request, reply) => {
        const { email, password } = request.body;
        if (typeof email !== "string" || typeof password !== "string") {
            return reply.status(400).send({ error: "email and password are required" });
        }
        const emailNorm = normalizeEmail(email);
        const db = await readDb();
        const user = db.users.find((u) => normalizeEmail(u.email) === emailNorm);
        if (!user) {
            return reply.status(401).send({ error: "invalid credentials" });
        }
        // Support legacy plaintext passwords in db.json (migrate on successful login).
        let ok = false;
        let changed = false;
        if (typeof user.passwordHash === "string") {
            ok = await bcrypt.compare(password, user.passwordHash);
        }
        else if (typeof user.password === "string") {
            ok = password === user.password;
            if (ok) {
                user.passwordHash = await bcrypt.hash(password, 10);
                delete user.password;
                changed = true;
            }
        }
        if (!ok) {
            return reply.status(401).send({ error: "invalid credentials" });
        }
        // Support legacy users without ids (migrate on successful login).
        if (typeof user.id !== "string" || !user.id) {
            user.id = crypto.randomUUID();
            changed = true;
        }
        if (changed) {
            await writeDb(db);
        }
        const token = fastify.jwt.sign({ sub: user.id, email: user.email });
        return reply.send({ token, user: { id: user.id, email: user.email } });
    });
    fastify.get("/me", { preHandler: fastify.authenticate }, async (request, reply) => {
        const authUser = request.user;
        if (!authUser?.sub)
            return reply.status(401).send({ error: "unauthorized" });
        const db = await readDb();
        const user = db.users.find((u) => u.id === authUser.sub);
        if (!user)
            return reply.status(401).send({ error: "unauthorized" });
        return reply.send({ user: { id: user.id, email: user.email } });
    });
}
//# sourceMappingURL=auth.js.map