import { PrismaClient } from "@prisma/client";
declare global {
    var prismaGlobal: PrismaClient | undefined;
}
export declare function createPrismaClient(): PrismaClient;
export declare const prisma: PrismaClient<import("@prisma/client").Prisma.PrismaClientOptions, never, import("@prisma/client/runtime/library").DefaultArgs>;
export default prisma;
//# sourceMappingURL=client.d.ts.map