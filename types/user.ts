import type { User } from "@/types/auth";

// ==========================================
// LOCAL CUSTOMER PASSWORD VERIFIER
// ==========================================

export interface LocalPasswordVerifier {
  algorithm: "PBKDF2";
  hash: "SHA-256";
  iterations: number;
  salt: string;
  digest: string;
}

// ==========================================
// LOCAL CUSTOMER DATABASE RECORD
// ==========================================

export interface LocalUserRecord extends User {
  role: "customer";

  passwordVerifier: LocalPasswordVerifier;
}

// ==========================================
// PUBLIC CUSTOMER PROFILE
// ==========================================

export type CustomerProfile = User & {
  role: "customer";
};