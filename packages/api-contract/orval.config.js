import { defineConfig } from "orval";
export default defineConfig({
    contract: {
        input: "./openapi.json",
        output: {
            client: "zod",
            mode: "single",
            target: "./src/generated/api.zod.ts",
        },
    },
});
