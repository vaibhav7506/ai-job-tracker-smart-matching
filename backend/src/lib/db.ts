import fs from "node:fs/promises";
import path from "node:path";

export type DbUser = {
  id: string;
  email: string;
  // New format
  passwordHash?: string;
  // Legacy format (migration support)
  password?: string;
  resumeText?: string;
};

export type DbApplication = {
  id: string;
  userId: string;
  jobId: string;
  jobTitle: string;
  company: string;
  status: string;
  timestamp: string;
  redirect_url?: string;
};

export type DbShape = {
  users: DbUser[];
  applications: DbApplication[];
};

// On Vercel, use /tmp (ephemeral) since filesystem is read-only
const dbPath = process.env.VERCEL
  ? path.join("/tmp", "db.json")
  : path.join(process.cwd(), "db.json");

export async function readDb(): Promise<DbShape> {
  try {
    const raw = await fs.readFile(dbPath, "utf8");
    const parsed = JSON.parse(raw) as Partial<DbShape>;
    return {
      users: Array.isArray(parsed.users) ? (parsed.users as DbUser[]) : [],
      applications: Array.isArray(parsed.applications)
        ? (parsed.applications as DbApplication[])
        : [],
    };
  } catch {
    return { users: [], applications: [] };
  }
}

export async function writeDb(next: DbShape): Promise<void> {
  // Pretty printed for easy debugging in a take-home project.
  await fs.writeFile(dbPath, JSON.stringify(next, null, 2), "utf8");
}

