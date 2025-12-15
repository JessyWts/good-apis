/**
 * Login Request DTO
 * Payload for user authentication
 */
export interface LoginRequestDto {
  email: string;
  password: string;
}

/**
 * Validate login request
 */
export function validateLoginRequest(data: any): data is LoginRequestDto {
  return (
    typeof data === "object" &&
    typeof data.email === "string" &&
    typeof data.password === "string" &&
    data.email.length > 0 &&
    data.password.length > 0
  );
}

// Todo: Version plus Robuste - but best version use zod for all validators
// export class LoginRequestDto {
//   private constructor(
//     public readonly email: string,
//     public readonly password: string
//   ) {}

//   static validate(data: unknown): LoginRequestDto {
//     if (!data || typeof data !== "object") {
//       throw new Error("Invalid login request payload");
//     }

//     const { email, password } = data as Record<string, unknown>;

//     if (!email || typeof email !== "string" || !email.includes("@")) {
//       throw new Error("Invalid email format");
//     }

//     if (!password || typeof password !== "string" || password.length < 6) {
//       throw new Error("Password must be at least 6 characters");
//     }

//     return new LoginRequestDto(email, password);
//   }
// }
