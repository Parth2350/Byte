import { z } from "zod";

export const DOMAIN_VALUES = [
  "AI",
  "WEB",
  "APP",
  "CYBER",
  "CLOUD",
  "BLOCKCHAIN",
  "UIUX",
] as const;

export const EXPERIENCE_VALUES = [
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
  "EXPERT",
] as const;

export const REGTYPE_VALUES = ["INDIVIDUAL", "DUO", "TEAM"] as const;

export const registerSchema = z.object({
  name: z.string().min(2, "Name is too short").max(80),
  email: z.string().email("Enter a valid email").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().min(8, "Enter a valid phone").max(20).optional().or(z.literal("")),
  college: z.string().min(2).max(120),
  branch: z.string().min(1).max(80),
  year: z.string().min(1).max(20),
  skills: z.array(z.string()).min(1, "Add at least one skill"),
  interests: z.array(z.string()).default([]),
  experience: z.enum(EXPERIENCE_VALUES),
  domain: z.enum(DOMAIN_VALUES),
  availability: z.string().max(60).optional().or(z.literal("")),
  githubUrl: z.string().url().optional().or(z.literal("")),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
  portfolioUrl: z.string().url().optional().or(z.literal("")),
  resumeUrl: z.string().url().optional().or(z.literal("")),
  registrationType: z.enum(REGTYPE_VALUES).default("INDIVIDUAL"),
  partnerEmail: z.string().email().optional().or(z.literal("")),
  referralCode: z.string().optional().or(z.literal("")),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const projectSchema = z.object({
  name: z.string().min(2, "Project name is required").max(120),
  description: z.string().min(10, "Add a longer description").max(2000),
  problemStatement: z.string().max(2000).optional().or(z.literal("")),
  domain: z.enum(DOMAIN_VALUES).optional(),
  techStack: z.array(z.string()).default([]),
  githubUrl: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  demoUrl: z.string().url().optional().or(z.literal("")),
  presentationUrl: z.string().url().optional().or(z.literal("")),
  videoUrl: z.string().url().optional().or(z.literal("")),
  submit: z.boolean().default(false),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export const scoreSchema = z.object({
  projectId: z.string(),
  innovation: z.number().min(0).max(10),
  technical: z.number().min(0).max(10),
  uiux: z.number().min(0).max(10),
  scalability: z.number().min(0).max(10),
  impact: z.number().min(0).max(10),
  presentation: z.number().min(0).max(10),
  feedback: z.string().max(2000).optional().or(z.literal("")),
});

export type ScoreInput = z.infer<typeof scoreSchema>;

export const contactSchema = z.object({
  name: z.string().min(2, "Name is too short").max(80),
  email: z.string().email("Enter a valid email"),
  message: z.string().min(10, "Message is too short").max(2000),
});

export type ContactInput = z.infer<typeof contactSchema>;
