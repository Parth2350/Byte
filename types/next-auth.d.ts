import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      byteCoins: number;
    } & DefaultSession["user"];
  }

  interface User {
    role: string;
    byteCoins: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    byteCoins: number;
  }
}
