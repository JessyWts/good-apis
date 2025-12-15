// src/shared/security/index.ts
import { env } from "../config/env";
import { JwtProvider } from "./JwtProvider";

export const jwtProvider = new JwtProvider(env.JWT_SECRET, env.JWT_EXPIRES_IN);
