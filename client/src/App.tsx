import { useState, useEffect } from "react";
import { QueryClientProvider, useQuery, useMutation } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { queryClient, apiRequest } from "./lib/queryClient";
import { ThemeProvider, useTheme } from "./components/ThemeProvider";

import TabNavigation from "./components/TabNavigation";
import JournalEntryForm from "./components/JournalEntryForm";
import DataTableView from "./components/DataTableView";
import FinesWarningsView from "./components/FinesWarningsView";
import SettingsView from "./components/SettingsView";
import ChartsView from "./components/ChartsView";
import type { HabitDefinition, JournalEntry } from "@shared/schema";


function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      data-testid="button-theme-toggle"
      className="ml-auto"
    >
      {theme === "light" ? "🌙" : "☀️"}
    </Button>
  );
}

function JournalApp() {
  const [activeTab, setActiveTab] = useState("entry");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Fetch habits from API
  const { data: habits = [], isLoading: habitsLoading, refetch: refetchHabits } = useQuery({
    queryKey: ["/api/habits"],
    queryFn: async () => {
      const response = await fetch("/api/habits");
      if (!response.ok) throw new Error("Failed to fetch habits");
      return response.json() as HabitDefinition[];
    }
  });

  // Habit mutations
  const addHabitMutation = useMutation({
    mutationFn: async (habitData: Omit<HabitDefinition, "id">) => {
      console.log("Frontend sending habit data:", habitData);
      const response = await apiRequest("POST", "/api/habits", habitData);
      const result = await response.json();
      console.log("Backend returned habit:", result);
      return result;
    },
    onSuccess: () => {
      refetchHabits();
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
    }
  });

  const updateHabitMutation = useMutation({
    mutationFn: async (habit: HabitDefinition) => {
      const response = await apiRequest("PUT", `/api/habits/${habit.id}`, habit);
      return response.json();
    },
    onSuccess: () => {
      refetchHabits();
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
    }
  });

  const deleteHabitMutation = useMutation({
    mutationFn: async (habitId: string) => {
      await apiRequest("DELETE", `/api/habits/${habitId}`);
    },
    onSuccess: () => {
      refetchHabits();
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
    }
  });
  
  // Keep entries as local state for now (can be migrated to API later)
  const [entries, setEntries] = useState<JournalEntry[]>([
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
  ]);

  const tabs = [
    { id: "entry", label: "Entry", icon: "✍️" },
    { id: "data", label: "Data", icon: "📊" },
    { id: "fines", label: "Fines", icon: "⚠️" },
    { id: "settings", label: "Settings", icon: "⚙️" },
    { id: "charts", label: "Charts", icon: "📈" },
  ];

  const handleSubmitEntry = async (entryData: { date: string; content: string; emoji?: string; habitValues: Record<string, string> }) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const existingEntryIndex = entries.findIndex(e => e.date === entryData.date);
    
    if (existingEntryIndex >= 0) {
      // Update existing entry
      setEntries(prev => prev.map((entry, index) => 
        index === existingEntryIndex 
          ? { ...entry, content: entryData.content, emoji: entryData.emoji, habitValues: entryData.habitValues }
          : entry
      ));
    } else {
      // Create new entry
      const newEntry: JournalEntry = {
        id: Date.now().toString(),
        date: entryData.date,
        content: entryData.content,
        emoji: entryData.emoji || null,
        habitValues: entryData.habitValues
      };
      setEntries(prev => [newEntry, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
    }

    console.log("Entry saved:", entryData);
  };

  const handleAddHabit = (habitData: Omit<HabitDefinition, "id">) => {
    addHabitMutation.mutate(habitData);
  };

  const handleUpdateHabit = (updatedHabit: HabitDefinition) => {
    updateHabitMutation.mutate(updatedHabit);
  };

  const handleDeleteHabit = (habitId: string) => {
    // Also remove habit values from all entries
    setEntries(prev => prev.map(entry => {
      const habitToDelete = habits.find(h => h.id === habitId);
      if (habitToDelete) {
        const { [habitToDelete.name]: _, ...remainingHabitValues } = entry.habitValues;
        return { ...entry, habitValues: remainingHabitValues };
      }
      return entry;
    }));
    deleteHabitMutation.mutate(habitId);
  };

  const getCurrentEntry = () => {
    return entries.find(e => e.date === selectedDate);
  };

  const handleEditEntry = (entry: JournalEntry) => {
    setSelectedDate(entry.date);
    setActiveTab("entry");
  };

  const currentEntry = getCurrentEntry();

  const renderTabContent = () => {
    if (habitsLoading) {
      return <div className="text-center py-8">Loading...</div>;
    }

    switch (activeTab) {
      case "entry":
        return (
          <JournalEntryForm
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            habits={habits}
            entries={entries}
            onSubmit={handleSubmitEntry}
            initialContent={currentEntry?.content || ""}
            initialEmoji={currentEntry?.emoji || ""}
            initialHabitValues={currentEntry?.habitValues || {}}
          />
        );
      case "data":
        return (
          <DataTableView
            entries={entries}
            habits={habits}
            onEditEntry={handleEditEntry}
          />
        );
      case "fines":
        return (
          <FinesWarningsView
            habits={habits}
            entries={entries}
          />
        );
      case "settings":
        return (
          <SettingsView
            habits={habits}
            onAddHabit={handleAddHabit}
            onUpdateHabit={handleUpdateHabit}
            onDeleteHabit={handleDeleteHabit}
          />
        );
      case "charts":
        return (
          <ChartsView
            entries={entries}
            habits={habits}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center justify-between p-4 border-b">
        <h1 className="text-2xl font-bold">Daily Journal & Habit Tracker</h1>
        <ThemeToggle />
      </div>
      
      <TabNavigation 
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {renderTabContent()}
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <JournalApp />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;