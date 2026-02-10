export type DbUser = {
    id: string;
    email: string;
    passwordHash?: string;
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
export declare function readDb(): Promise<DbShape>;
export declare function writeDb(next: DbShape): Promise<void>;
//# sourceMappingURL=db.d.ts.map