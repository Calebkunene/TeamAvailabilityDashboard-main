import { pgTable, text, serial, integer, boolean, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const teamMembers = pgTable("team_members", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  role: varchar("role", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  avatar: text("avatar"),
  availability: jsonb("availability").notNull().default({}),
});

export const availabilitySchema = z.object({
  status: z.enum(["available", "partial", "unavailable"]),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  notes: z.string().optional(),
});

export const weeklyAvailabilitySchema = z.object({
  monday: availabilitySchema.optional(),
  tuesday: availabilitySchema.optional(),
  wednesday: availabilitySchema.optional(),
  thursday: availabilitySchema.optional(),
  friday: availabilitySchema.optional(),
  saturday: availabilitySchema.optional(),
  sunday: availabilitySchema.optional(),
});

export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({
  id: true,
}).extend({
  availability: weeklyAvailabilitySchema.optional(),
});

export const updateTeamMemberSchema = insertTeamMemberSchema.partial();

export const updateAvailabilitySchema = z.object({
  memberId: z.number(),
  day: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]),
  availability: availabilitySchema,
});

export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;
export type UpdateTeamMember = z.infer<typeof updateTeamMemberSchema>;
export type TeamMember = typeof teamMembers.$inferSelect;
export type UpdateAvailability = z.infer<typeof updateAvailabilitySchema>;
export type WeeklyAvailability = z.infer<typeof weeklyAvailabilitySchema>;
export type DayAvailability = z.infer<typeof availabilitySchema>;
