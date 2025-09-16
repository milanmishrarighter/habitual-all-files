import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  // Habit routes
  app.get("/api/habits", async (req, res) => {
    try {
      const habits = await storage.getHabits();
      res.json(habits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habits" });
    }
  });

  app.post("/api/habits", async (req, res) => {
    try {
      console.log("Backend received habit data:", req.body);
      const newHabit = await storage.createHabit(req.body);
      console.log("Backend created habit:", newHabit);
      res.status(201).json(newHabit);
    } catch (error) {
      console.error("Error creating habit:", error);
      res.status(400).json({ error: "Invalid habit data" });
    }
  });

  app.put("/api/habits/:id", async (req, res) => {
    try {
      const habitData = { ...req.body, id: req.params.id };
      const updatedHabit = await storage.updateHabit(habitData);
      res.json(updatedHabit);
    } catch (error) {
      res.status(400).json({ error: "Failed to update habit" });
    }
  });

  app.delete("/api/habits/:id", async (req, res) => {
    try {
      await storage.deleteHabit(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete habit" });
    }
  });

  // Journal entry routes
  app.get("/api/entries", async (req, res) => {
    try {
      const entries = await storage.getEntries();
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch entries" });
    }
  });

  app.post("/api/entries", async (req, res) => {
    try {
      const newEntry = await storage.createEntry(req.body);
      res.status(201).json(newEntry);
    } catch (error) {
      res.status(400).json({ error: "Invalid entry data" });
    }
  });

  app.put("/api/entries/:id", async (req, res) => {
    try {
      const entryData = { ...req.body, id: req.params.id };
      const updatedEntry = await storage.updateEntry(entryData);
      res.json(updatedEntry);
    } catch (error) {
      res.status(400).json({ error: "Failed to update entry" });
    }
  });

  app.delete("/api/entries/:id", async (req, res) => {
    try {
      await storage.deleteEntry(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete entry" });
    }
  });

  // Fine routes
  app.get("/api/fines", async (req, res) => {
    try {
      const fines = await storage.getFines();
      res.json(fines);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch fines" });
    }
  });

  app.post("/api/fines", async (req, res) => {
    try {
      const newFine = await storage.createFine(req.body);
      res.status(201).json(newFine);
    } catch (error) {
      res.status(400).json({ error: "Invalid fine data" });
    }
  });

  app.put("/api/fines/:id", async (req, res) => {
    try {
      const fineData = { ...req.body, id: req.params.id };
      const updatedFine = await storage.updateFine(fineData);
      res.json(updatedFine);
    } catch (error) {
      res.status(400).json({ error: "Failed to update fine" });
    }
  });

  app.delete("/api/fines/:id", async (req, res) => {
    try {
      await storage.deleteFine(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete fine" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
