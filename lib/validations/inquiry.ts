import { z } from "zod";
import { BUDGET_OPTIONS, SERVICE_OPTIONS, TIMELINE_OPTIONS } from "@/lib/constants";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Please keep this under ${max} characters`)
    .optional()
    .or(z.literal(""));

export const inquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(100, "Please keep your name under 100 characters"),
  email: z.string().trim().email("Enter a valid email address").max(200),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s\-()]{8,18}$/, "Enter a valid phone number (e.g. +91 98765 43210)"),
  company: optionalText(120),
  service: z.enum(SERVICE_OPTIONS, { message: "Please choose a service" }),
  projectTitle: z
    .string()
    .trim()
    .min(3, "Please give your project a title")
    .max(150, "Please keep the title under 150 characters"),
  description: z
    .string()
    .trim()
    .min(20, "Please describe your project in at least 20 characters")
    .max(5000, "Please keep the description under 5000 characters"),
  budget: z.enum(BUDGET_OPTIONS, { message: "Please choose a budget range" }),
  timeline: z.enum(TIMELINE_OPTIONS, { message: "Please choose an expected timeline" }),
  referenceUrl: z
    .string()
    .trim()
    .url("Enter a valid URL (including https://)")
    .max(500)
    .optional()
    .or(z.literal("")),
  additionalNotes: optionalText(2000),
  // Honeypot: real users never fill this hidden field.
  website: z.string().max(0, "Spam detected").optional().or(z.literal("")),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

export const inquiryStatuses = ["New", "Contacted", "Discussion", "Proposal Sent", "Confirmed", "Rejected"] as const;
