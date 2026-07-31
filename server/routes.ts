import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTeamMemberSchema, updateTeamMemberSchema, updateAvailabilitySchema } from "@shared/schema";
import multer from "multer";
import { parse } from "csv-parse";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";
import path from "path";
import fs from "fs";

// Extend Request interface to include file property
interface RequestWithFile extends Request {
  file?: Express.Multer.File;
}

const upload = multer({
  dest: "server/uploads/",
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req: any, file: any, cb: any) => {
    if (file.fieldname === "avatar" && file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else if (file.fieldname === "csv" && file.mimetype === "text/csv") {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type"));
    }
  },
});

const csvRowSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  email: z.string().email(),
  monday: z.string().optional(),
  tuesday: z.string().optional(),
  wednesday: z.string().optional(),
  thursday: z.string().optional(),
  friday: z.string().optional(),
  saturday: z.string().optional(),
  sunday: z.string().optional(),
});

function parseTimeRange(timeStr: string) {
  if (!timeStr || timeStr.toLowerCase() === "off" || timeStr.toLowerCase() === "unavailable") {
    return { status: "unavailable" as const };
  }
  
  const timeMatch = timeStr.match(/(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})/);
  if (timeMatch) {
    const [, startHour, startMin, endHour, endMin] = timeMatch;
    const startTime = `${startHour.padStart(2, "0")}:${startMin}`;
    const endTime = `${endHour.padStart(2, "0")}:${endMin}`;
    
    // Check if it's a full day (8+ hours)
    const start = parseInt(startHour) * 60 + parseInt(startMin);
    const end = parseInt(endHour) * 60 + parseInt(endMin);
    const duration = end - start;
    
    return {
      status: duration >= 480 ? ("available" as const) : ("partial" as const),
      startTime,
      endTime,
    };
  }
  
  return { status: "unavailable" as const };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all team members
  app.get("/api/team-members", async (req, res) => {
    try {
      const members = await storage.getTeamMembers();
      res.json(members);
    } catch (error) {
      console.error("Error getting team members:", error);
      res.status(500).json({ message: "Failed to fetch team members" });
    }
  });

  // Get single team member
  app.get("/api/team-members/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const member = await storage.getTeamMember(id);
      if (!member) {
        return res.status(404).json({ message: "Team member not found" });
      }
      res.json(member);
    } catch (error) {
      console.error("Error getting team member:", error);
      res.status(500).json({ message: "Failed to fetch team member" });
    }
  });

  // Create team member
  app.post("/api/team-members", async (req, res) => {
    try {
      const result = insertTeamMemberSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: fromZodError(result.error).toString() });
      }

      const member = await storage.createTeamMember(result.data);
      res.status(201).json(member);
    } catch (error) {
      console.error("Error creating team member:", error);
      res.status(500).json({ message: "Failed to create team member" });
    }
  });

  // Update team member
  app.put("/api/team-members/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const result = updateTeamMemberSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: fromZodError(result.error).toString() });
      }

      const member = await storage.updateTeamMember(id, result.data);
      if (!member) {
        return res.status(404).json({ message: "Team member not found" });
      }
      res.json(member);
    } catch (error) {
      console.error("Error updating team member:", error);
      res.status(500).json({ message: "Failed to update team member" });
    }
  });

  // Delete team member
  app.delete("/api/team-members/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteTeamMember(id);
      if (!deleted) {
        return res.status(404).json({ message: "Team member not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting team member:", error);
      res.status(500).json({ message: "Failed to delete team member" });
    }
  });

  // Update availability
  app.post("/api/availability", async (req, res) => {
    try {
      const result = updateAvailabilitySchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: fromZodError(result.error).toString() });
      }

      const member = await storage.updateAvailability(result.data);
      if (!member) {
        return res.status(404).json({ message: "Team member not found" });
      }
      res.json(member);
    } catch (error) {
      console.error("Error updating availability:", error);
      res.status(500).json({ message: "Failed to update availability" });
    }
  });

  // Upload avatar
  app.post("/api/upload-avatar", upload.single("avatar"), async (req: RequestWithFile, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const ext = path.extname(req.file.originalname);
      const filename = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ext}`;
      const newPath = path.join("server/uploads", filename);

      fs.renameSync(req.file.path, newPath);

      res.json({ 
        message: "Avatar uploaded successfully", 
        filename: `/api/uploads/${filename}` 
      });
    } catch (error) {
      console.error("Error uploading avatar:", error);
      res.status(500).json({ message: "Failed to upload avatar" });
    }
  });

  // Serve uploaded files
  app.get("/api/uploads/:filename", (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join("server/uploads", filename);
    
    if (fs.existsSync(filePath)) {
      res.sendFile(path.resolve(filePath));
    } else {
      res.status(404).json({ message: "File not found" });
    }
  });

  // Upload CSV
  app.post("/api/upload-csv", upload.single("csv"), async (req: RequestWithFile, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No CSV file uploaded" });
      }

      const csvData = fs.readFileSync(req.file.path, "utf-8");
      const records: any[] = [];

      parse(csvData, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      })
        .on("data", (row) => records.push(row))
        .on("end", async () => {
          try {
            const validatedMembers = [];
            const errors = [];

            for (let i = 0; i < records.length; i++) {
              const row = records[i];
              const rowResult = csvRowSchema.safeParse(row);
              
              if (!rowResult.success) {
                errors.push(`Row ${i + 1}: ${fromZodError(rowResult.error).toString()}`);
                continue;
              }

              const { name, role, email, monday, tuesday, wednesday, thursday, friday, saturday, sunday } = rowResult.data;

              const availability = {
                monday: monday ? parseTimeRange(monday) : { status: "unavailable" as const },
                tuesday: tuesday ? parseTimeRange(tuesday) : { status: "unavailable" as const },
                wednesday: wednesday ? parseTimeRange(wednesday) : { status: "unavailable" as const },
                thursday: thursday ? parseTimeRange(thursday) : { status: "unavailable" as const },
                friday: friday ? parseTimeRange(friday) : { status: "unavailable" as const },
                saturday: saturday ? parseTimeRange(saturday) : { status: "unavailable" as const },
                sunday: sunday ? parseTimeRange(sunday) : { status: "unavailable" as const },
              };

              validatedMembers.push({
                name,
                role,
                email,
                availability,
              });
            }

            if (errors.length > 0) {
              return res.status(400).json({ message: "CSV validation errors", errors });
            }

            const createdMembers = await storage.bulkCreateTeamMembers(validatedMembers);
            
            // Clean up uploaded file
            if (req.file) {
              fs.unlinkSync(req.file.path);
            }

            res.json({ 
              message: "CSV uploaded successfully", 
              created: createdMembers.length,
              members: createdMembers 
            });
          } catch (error) {
            console.error("Error processing CSV:", error);
            res.status(500).json({ message: "Failed to process CSV file" });
          }
        })
        .on("error", (error) => {
          console.error("CSV parsing error:", error);
          res.status(400).json({ message: "Invalid CSV format" });
        });
    } catch (error) {
      console.error("Error uploading CSV:", error);
      res.status(500).json({ message: "Failed to upload CSV" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
