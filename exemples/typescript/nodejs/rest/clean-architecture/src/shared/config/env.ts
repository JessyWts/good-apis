import type ms from "ms";

export const env = {
  JWT_SECRET: process.env.JWT_SECRET ?? "dev-secret-change-me",
  JWT_EXPIRES_IN:
    (process.env.JWT_EXPIRES_IN as ms.StringValue) ?? ("1h" as ms.StringValue),
};
