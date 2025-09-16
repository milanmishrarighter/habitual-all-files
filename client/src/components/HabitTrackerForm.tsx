import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

type TrackingRequirement = {
  value: string;
  period: "weekly" | "monthly" | "yearly";
  frequency: number;
  description?: string;
};

type OOCConfig = {
  enabled: boolean;
  allowance?: {
    weekly?: number;
    monthly?: number;
    yearly?: number;
  };
};

type YearlyGoal = {
  target: number;
  positiveValues: string[];
};

type FineConfig = {
  basis: "weekly" | "yearly";
  amount: number;
};

type HabitDefinition = {
  id: string;
  name: string;
  possibleValues: string[];
  trackingRequirements: TrackingRequirement[];
  oocConfig: OOCConfig;
  yearlyGoal?: YearlyGoal;
  fine?: FineConfig;
};

type JournalEntry = {
  id: string;
  date: string;
  content: string;
  emoji?: string;
  habitValues: Record<string, string>;
};

type HabitTrackerFormProps = {
  habits: HabitDefinition[];
  entries: JournalEntry[];
  habitValues: Record<string, string>;
  onHabitChange: (habitName: string, value: string) => void;
  selectedDate: string;
};

// Helper function to get out-of-control miss count for a period
const getOOCCount = (habit: HabitDefinition, entries: JournalEntry[], period: "weekly" | "monthly" | "yearly", currentDate: string): number => {
  const today = new Date(currentDate);
  let startDate: Date;
  
  if (period === "weekly") {
    startDate = new Date(today);
    startDate.setDate(today.getDate() - today.getDay());
  } else if (period === "monthly") {
    startDate = new Date(today.getFullYear(), today.getMonth(), 1);
  } else {
    startDate = new Date(today.getFullYear(), 0, 1);
  }

  return entries.filter(entry => {
    const entryDate = new Date(entry.date);
    return entryDate >= startDate && entryDate <= today && entry.habitValues[habit.name] === "Out of Control";
  }).length;
};

export default function HabitTrackerForm({ habits, entries, habitValues, onHabitChange, selectedDate }: HabitTrackerFormProps) {
  const [oocToggles, setOocToggles] = useState<Record<string, boolean>>({});

  const handleOOCToggle = (habitName: string, enabled: boolean) => {
    setOocToggles(prev => ({ ...prev, [habitName]: enabled }));
    if (enabled) {
      onHabitChange(habitName, "Out of Control");
    } else {
      onHabitChange(habitName, "");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Habit Tracking</CardTitle>
        <p className="text-sm text-muted-foreground">
          Track your daily habits and mark any that were missed due to circumstances beyond your control.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {habits.map((habit) => {
          const isOOCEnabled = oocToggles[habit.name] || habitValues[habit.name] === "Out of Control";
          const currentValue = habitValues[habit.name] || "";
          
          // Calculate remaining OOC allowances
          const weeklyOOCUsed = getOOCCount(habit, entries, "weekly", selectedDate);
          const monthlyOOCUsed = getOOCCount(habit, entries, "monthly", selectedDate);
          const yearlyOOCUsed = getOOCCount(habit, entries, "yearly", selectedDate);
          
          const weeklyRemaining = Math.max(0, (habit.oocConfig.allowance?.weekly || 0) - weeklyOOCUsed);
          const monthlyRemaining = Math.max(0, (habit.oocConfig.allowance?.monthly || 0) - monthlyOOCUsed);
          const yearlyRemaining = Math.max(0, (habit.oocConfig.allowance?.yearly || 0) - yearlyOOCUsed);

          return (
            <div key={habit.id} className="space-y-3 p-4 border rounded-md">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">{habit.name}</h4>
                {habit.oocConfig.enabled && (
                  <div className="flex items-center space-x-2">
                    <Label htmlFor={`ooc-${habit.id}`} className="text-sm">Out of Control Miss</Label>
                    <Switch
                      id={`ooc-${habit.id}`}
                      checked={isOOCEnabled}
                      onCheckedChange={(checked) => handleOOCToggle(habit.name, checked)}
                      data-testid={`switch-ooc-${habit.name}`}
                    />
                  </div>
                )}
              </div>

              {isOOCEnabled ? (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    This habit is marked as out of control miss for circumstances beyond your control.
                  </p>
                  {habit.oocConfig.allowance && (
                    <div className="flex gap-2 flex-wrap">
                      {habit.oocConfig.allowance.weekly && (
                        <Badge variant={weeklyRemaining > 0 ? "secondary" : "destructive"}>
                          Weekly: {weeklyRemaining}/{habit.oocConfig.allowance.weekly} left
                        </Badge>
                      )}
                      {habit.oocConfig.allowance.monthly && (
                        <Badge variant={monthlyRemaining > 0 ? "secondary" : "destructive"}>
                          Monthly: {monthlyRemaining}/{habit.oocConfig.allowance.monthly} left
                        </Badge>
                      )}
                      {habit.oocConfig.allowance.yearly && (
                        <Badge variant={yearlyRemaining > 0 ? "secondary" : "destructive"}>
                          Yearly: {yearlyRemaining}/{habit.oocConfig.allowance.yearly} left
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor={`habit-${habit.id}`}>Status</Label>
                  <Select
                    value={currentValue}
                    onValueChange={(value) => onHabitChange(habit.name, value)}
                  >
                    <SelectTrigger id={`habit-${habit.id}`} data-testid={`select-habit-${habit.name}`}>
                      <SelectValue placeholder="Select status..." />
                    </SelectTrigger>
                    <SelectContent>
                      {habit.possibleValues.map((value) => (
                        <SelectItem key={value} value={value}>
                          {value}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Yearly Goal Progress */}
              {habit.yearlyGoal && (
                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Yearly Goal Progress</span>
                    <span>
                      {entries.filter(entry => {
                        const entryDate = new Date(entry.date);
                        const currentYear = new Date().getFullYear();
                        return entryDate.getFullYear() === currentYear && 
                               habit.yearlyGoal?.positiveValues.includes(entry.habitValues[habit.name] || "");
                      }).length} / {habit.yearlyGoal.target}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {habits.length === 0 && (
          <p className="text-center text-muted-foreground py-8">
            No habits configured. Go to Settings to add your first habit!
          </p>
        )}
      </CardContent>
    </Card>
  );
}