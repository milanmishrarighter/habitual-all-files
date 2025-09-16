import { type HabitDefinition, type JournalEntry, type FinesPayment } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // Habit operations
  getHabits(): Promise<HabitDefinition[]>;
  createHabit(habit: Omit<HabitDefinition, "id">): Promise<HabitDefinition>;
  updateHabit(habit: HabitDefinition): Promise<HabitDefinition>;
  deleteHabit(habitId: string): Promise<void>;
  
  // Journal entry operations  
  getEntries(): Promise<JournalEntry[]>;
  createEntry(entry: Omit<JournalEntry, "id">): Promise<JournalEntry>;
  updateEntry(entry: JournalEntry): Promise<JournalEntry>;
  deleteEntry(entryId: string): Promise<void>;
  
  // Fine operations
  getFines(): Promise<FinesPayment[]>;
  createFine(fine: Omit<FinesPayment, "id">): Promise<FinesPayment>;
  updateFine(fine: FinesPayment): Promise<FinesPayment>;
  deleteFine(fineId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private habits: Map<string, HabitDefinition>;
  private entries: Map<string, JournalEntry>;
  private fines: Map<string, FinesPayment>;

  constructor() {
    this.habits = new Map();
    this.entries = new Map();
    this.fines = new Map();
    this.initializeWithMockData();
  }

  private initializeWithMockData() {
    // Initialize with existing mock data for backward compatibility
    const mockHabits: HabitDefinition[] = [
      {
        id: "1",
        name: "Exercise",
        possibleValues: ["Yes", "No", "Minimal"],
        trackingRequirements: [
          { value: "Yes", period: "weekly", frequency: 5 }
        ],
        oocConfig: { 
          enabled: true, 
          allowance: 15
        },
        yearlyGoal: {
          target: 260,
          positiveValues: ["Yes", "Minimal"]
        },
        fine: {
          basis: "weekly",
          amount: 100
        },
        color: "#ef4444" // Red for exercise
      },
      {
        id: "2", 
        name: "Reading",
        possibleValues: ["Yes", "No", "Minimal", "Bare minimum"],
        trackingRequirements: [
          { value: "Yes", period: "weekly", frequency: 7 },
          { value: "Bare minimum", period: "monthly", frequency: 4 }
        ],
        oocConfig: { 
          enabled: true, 
          allowance: 20
        },
        yearlyGoal: {
          target: 300,
          positiveValues: ["Yes", "Minimal", "Bare minimum"]
        },
        fine: {
          basis: "weekly",
          amount: 50
        },
        color: "#22c55e" // Green for reading
      },
      {
        id: "3",
        name: "Meditation",
        possibleValues: ["Yes", "No", "Partial"],
        trackingRequirements: [
          { value: "Yes", period: "weekly", frequency: 4 }
        ],
        oocConfig: { enabled: false },
        yearlyGoal: null,
        fine: {
          basis: "weekly", 
          amount: 75
        },
        color: "#8b5cf6" // Purple for meditation
      }
    ];

    const mockEntries: JournalEntry[] = [
      {
        id: "1",
        date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0],
        content: "Had a great day today! Went for a morning run and felt energized throughout the day. Read a fascinating chapter about productivity habits. Looking forward to implementing some new strategies tomorrow.",
        emoji: "😊",
        habitValues: {
          "Exercise": "Yes",
          "Reading": "Yes",
          "Meditation": "No"
        }
      },
      {
        id: "2",
        date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
        content: "Feeling a bit overwhelmed with work tasks. Managed to squeeze in some reading during lunch break but skipped my usual workout. Need to better organize my schedule.",
        emoji: "😔",
        habitValues: {
          "Exercise": "No",
          "Reading": "Minimal",
          "Meditation": "Yes"
        }
      }
    ];

    // Initialize maps with mock data
    mockHabits.forEach(habit => this.habits.set(habit.id, habit));
    mockEntries.forEach(entry => this.entries.set(entry.id, entry));
  }

  // Habit operations
  async getHabits(): Promise<HabitDefinition[]> {
    return Array.from(this.habits.values());
  }

  async createHabit(habit: Omit<HabitDefinition, "id">): Promise<HabitDefinition> {
    const id = randomUUID();
    const newHabit: HabitDefinition = { ...habit, id };
    console.log("Storage creating habit with data:", newHabit);
    this.habits.set(id, newHabit);
    console.log("Storage saved habit, current habits:", Array.from(this.habits.values()).map(h => ({ id: h.id, name: h.name, color: h.color })));
    return newHabit;
  }

  async updateHabit(habit: HabitDefinition): Promise<HabitDefinition> {
    this.habits.set(habit.id, habit);
    return habit;
  }

  async deleteHabit(habitId: string): Promise<void> {
    this.habits.delete(habitId);
  }

  // Journal entry operations
  async getEntries(): Promise<JournalEntry[]> {
    return Array.from(this.entries.values());
  }

  async createEntry(entry: Omit<JournalEntry, "id">): Promise<JournalEntry> {
    const id = randomUUID();
    const newEntry: JournalEntry = { ...entry, id };
    this.entries.set(id, newEntry);
    return newEntry;
  }

  async updateEntry(entry: JournalEntry): Promise<JournalEntry> {
    this.entries.set(entry.id, entry);
    return entry;
  }

  async deleteEntry(entryId: string): Promise<void> {
    this.entries.delete(entryId);
  }

  // Fine operations
  async getFines(): Promise<FinesPayment[]> {
    return Array.from(this.fines.values());
  }

  async createFine(fine: Omit<FinesPayment, "id">): Promise<FinesPayment> {
    const id = randomUUID();
    const newFine: FinesPayment = { ...fine, id };
    this.fines.set(id, newFine);
    return newFine;
  }

  async updateFine(fine: FinesPayment): Promise<FinesPayment> {
    this.fines.set(fine.id, fine);
    return fine;
  }

  async deleteFine(fineId: string): Promise<void> {
    this.fines.delete(fineId);
  }
}

export const storage = new MemStorage();
