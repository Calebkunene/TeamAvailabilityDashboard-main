import { teamMembers, type TeamMember, type InsertTeamMember, type UpdateTeamMember, type UpdateAvailability, type WeeklyAvailability } from "@shared/schema";
import { readFile, writeFile } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

export interface IStorage {
  getTeamMembers(): Promise<TeamMember[]>;
  getTeamMember(id: number): Promise<TeamMember | undefined>;
  createTeamMember(member: InsertTeamMember): Promise<TeamMember>;
  updateTeamMember(id: number, member: UpdateTeamMember): Promise<TeamMember | undefined>;
  deleteTeamMember(id: number): Promise<boolean>;
  updateAvailability(update: UpdateAvailability): Promise<TeamMember | undefined>;
  bulkCreateTeamMembers(members: InsertTeamMember[]): Promise<TeamMember[]>;
}

export class MemStorage implements IStorage {
  private teamMembers: Map<number, TeamMember>;
  private currentId: number;
  private dataFilePath: string;

  constructor() {
    this.teamMembers = new Map();
    this.currentId = 1;
    this.dataFilePath = path.join(process.cwd(), "server", "data", "team.json");
    this.loadData();
  }

  private async loadData() {
    try {
      if (existsSync(this.dataFilePath)) {
        const data = await readFile(this.dataFilePath, "utf-8");
        const parsed = JSON.parse(data);
        this.teamMembers = new Map(parsed.members || []);
        this.currentId = parsed.currentId || 1;
      } else {
        // Initialize with default data
        await this.initializeDefaultData();
      }
    } catch (error) {
      console.error("Error loading data:", error);
      await this.initializeDefaultData();
    }
  }

  private async initializeDefaultData() {
    const defaultMembers: InsertTeamMember[] = [
      {
        name: "Alice Johnson",
        role: "Frontend Developer",
        email: "alice@company.com",
        avatar: "/api/avatars/alice.png",
        availability: {
          monday: { status: "available", startTime: "09:00", endTime: "17:00" },
          tuesday: { status: "available", startTime: "09:00", endTime: "17:00" },
          wednesday: { status: "available", startTime: "09:00", endTime: "17:00" },
          thursday: { status: "available", startTime: "09:00", endTime: "17:00" },
          friday: { status: "unavailable" },
          saturday: { status: "partial", startTime: "10:00", endTime: "14:00" },
          sunday: { status: "unavailable" }
        }
      },
      {
        name: "John Smith",
        role: "Backend Developer",
        email: "john@company.com",
        avatar: "/api/avatars/john.png",
        availability: {
          monday: { status: "available", startTime: "08:00", endTime: "16:00" },
          tuesday: { status: "unavailable", notes: "Sick" },
          wednesday: { status: "available", startTime: "08:00", endTime: "16:00" },
          thursday: { status: "partial", startTime: "10:00", endTime: "16:00" },
          friday: { status: "available", startTime: "08:00", endTime: "16:00" },
          saturday: { status: "available", startTime: "09:00", endTime: "15:00" },
          sunday: { status: "unavailable" }
        }
      },
      {
        name: "Carol Davis",
        role: "UI/UX Designer",
        email: "carol@company.com",
        avatar: "/api/avatars/carol.png",
        availability: {
          monday: { status: "unavailable", notes: "Vacation" },
          tuesday: { status: "partial", startTime: "13:00", endTime: "17:00" },
          wednesday: { status: "available", startTime: "09:00", endTime: "17:00" },
          thursday: { status: "available", startTime: "09:00", endTime: "17:00" },
          friday: { status: "available", startTime: "09:00", endTime: "17:00" },
          saturday: { status: "partial", startTime: "10:00", endTime: "14:00" },
          sunday: { status: "unavailable" }
        }
      }
    ];

    for (const member of defaultMembers) {
      await this.createTeamMember(member);
    }
  }

  private async saveData() {
    try {
      const data = {
        members: Array.from(this.teamMembers.entries()),
        currentId: this.currentId
      };
      await writeFile(this.dataFilePath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error("Error saving data:", error);
    }
  }

  async getTeamMembers(): Promise<TeamMember[]> {
    return Array.from(this.teamMembers.values());
  }

  async getTeamMember(id: number): Promise<TeamMember | undefined> {
    return this.teamMembers.get(id);
  }

  async createTeamMember(member: InsertTeamMember): Promise<TeamMember> {
    const id = this.currentId++;
    const newMember: TeamMember = {
      ...member,
      id,
      avatar: member.avatar || null,
      availability: member.availability || {}
    };
    this.teamMembers.set(id, newMember);
    await this.saveData();
    return newMember;
  }

  async updateTeamMember(id: number, member: UpdateTeamMember): Promise<TeamMember | undefined> {
    const existingMember = this.teamMembers.get(id);
    if (!existingMember) return undefined;

    const updatedMember = { ...existingMember, ...member };
    this.teamMembers.set(id, updatedMember);
    await this.saveData();
    return updatedMember;
  }

  async deleteTeamMember(id: number): Promise<boolean> {
    const deleted = this.teamMembers.delete(id);
    if (deleted) {
      await this.saveData();
    }
    return deleted;
  }

  async updateAvailability(update: UpdateAvailability): Promise<TeamMember | undefined> {
    const member = this.teamMembers.get(update.memberId);
    if (!member) return undefined;

    const availability = (member.availability as WeeklyAvailability) || {};
    availability[update.day] = update.availability;

    const updatedMember = { ...member, availability };
    this.teamMembers.set(update.memberId, updatedMember);
    await this.saveData();
    return updatedMember;
  }

  async bulkCreateTeamMembers(members: InsertTeamMember[]): Promise<TeamMember[]> {
    const createdMembers: TeamMember[] = [];
    for (const member of members) {
      const created = await this.createTeamMember(member);
      createdMembers.push(created);
    }
    return createdMembers;
  }
}

export const storage = new MemStorage();
