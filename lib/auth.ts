import { betterAuth } from "better-auth/minimal";
import {nextCookies} from "better-auth/next-js";
import {prisma} from "./prisma";
import { prismaAdapter } from "better-auth/adapters/prisma";

export const auth = betterAuth({
    appName: "mobsearch",
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    database: prismaAdapter(prisma, {
        provider: "mongodb",
    }),
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        maxPasswordLength: 128,
    },
    plugins: [
        nextCookies(),
    ],
})

export type Session = typeof auth.$Infer.Session;
