import { z } from "zod";
import { MEETING_METHODS, SERVICE_OPTIONS } from "@/lib/constants";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .or(z.literal(""));

export const appointmentSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(200),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s\-()]{8,18}$/, "Enter a valid phone number (e.g. +91 98765 43210)"),
  company: optionalText(120),
  service: z.enum(SERVICE_OPTIONS, { message: "Please choose a service" }),
  description: z
    .string()
    .trim()
    .min(10, "Please describe your project briefly (at least 10 characters)")
    .max(2000),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Please choose a time slot"),
  meetingMethod: z.enum(MEETING_METHODS, { message: "Please choose a meeting method" }),
  timezone: z.string().trim().max(64).optional().or(z.literal("")),
  website: z.string().max(0, "Spam detected").optional().or(z.literal("")),
});

export type AppointmentInput = z.infer<typeof appointmentSchema>;

export const cancelSchema = z.object({
  bookingNumber: z.string().trim().min(4).max(40),
  email: z.string().trim().email(),
  action: z.enum(["cancel", "reschedule"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional().or(z.literal("")),
});
