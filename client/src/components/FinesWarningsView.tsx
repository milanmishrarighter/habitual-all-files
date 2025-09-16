import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import type { HabitDefinition, JournalEntry } from "@shared/schema";

type WeeklyHabitStatus = {
  habitName: string;
  completed: number;
  originalRequired: number;
  adjustedRequired: number;
  oocCount: number;
  percentage: number;
  status: "on-track" | "behind" | "missed";
  fineAmount: number;
  period: string;
  key: string;
};

type WeeklyFine = {
  weekStart: string;
  weekEnd: string;
  totalAmount: number;
  habits: { name: string; amount: number; deficit: number }[];
  paymentStatus: "paid" | "unpaid";
};

type FinesWarningsViewProps = {
  habits: HabitDefinition[];
  entries: JournalEntry[];
};

// Helper function to get start of week (Sunday)
const getWeekStart = (date: Date): Date => {
  const start = new Date(date);
  start.setDate(date.getDate() - date.getDay());
  start.setHours(0, 0, 0, 0);
  return start;
};

// Helper function to get end of week (Saturday)  
const getWeekEnd = (date: Date): Date => {
  const end = new Date(date);
  end.setDate(date.getDate() + (6 - date.getDay()));
  end.setHours(23, 59, 59, 999);
  return end;
};

// Helper function to get OOC count for a period
const getOOCCount = (habit: HabitDefinition, entries: JournalEntry[], startDate: Date, endDate: Date): number => {
  return entries?.filter(entry => {
    const entryDate = new Date(entry.date);
    return entryDate >= startDate && entryDate <= endDate && entry.habitValues[habit.name] === "Out of Control";
  }).length || 0;
};

export default function FinesWarningsView({ habits, entries }: FinesWarningsViewProps) {
  const [weeklyPayments, setWeeklyPayments] = useState<Record<string, "paid" | "unpaid">>({});

  const getFlexibleHabitStatus = (): WeeklyHabitStatus[] => {
    const today = new Date();
    const allStatuses: WeeklyHabitStatus[] = [];
    
    habits.forEach(habit => {
      if (!habit.trackingRequirements) return;
      
      habit.trackingRequirements.forEach(req => {
        let startDate: Date;
        let endDate: Date;
        let periodName: string;
        
        if (req.period === "weekly") {
          startDate = getWeekStart(today);
          endDate = getWeekEnd(today);
          periodName = "weekly";
        } else if (req.period === "monthly") {
          startDate = new Date(today.getFullYear(), today.getMonth(), 1);
          endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
          periodName = "monthly";
        } else {
          startDate = new Date(today.getFullYear(), 0, 1);
          endDate = new Date(today.getFullYear(), 11, 31);
          periodName = "yearly";
        }

        const periodEntries = entries?.filter(entry => {
          const entryDate = new Date(entry.date);
          return entryDate >= startDate && entryDate <= endDate;
        }) || [];

        const completedCount = periodEntries.filter(entry => {
          const value = entry.habitValues[habit.name];
          return value === req.value;
        }).length;

        // Calculate out-of-control misses for this period
        const oocCount = getOOCCount(habit, entries, startDate, endDate);
        
        // Get allowance for this period (only if OOC is enabled and yearly period)
        let allowedOOC = 0;
        if (habit.oocConfig.enabled && habit.oocConfig.allowance && req.period === "yearly") {
          allowedOOC = habit.oocConfig.allowance;
        }
        
        // Apply OOC reduction only up to the allowed amount
        const appliedOOC = Math.min(oocCount, allowedOOC);
        const adjustedRequired = Math.max(0, req.frequency - appliedOOC);
        
        const percentage = adjustedRequired > 0 ? (completedCount / adjustedRequired) * 100 : 100;
        
        let status: "on-track" | "behind" | "missed" = "on-track";
        if (percentage < 50) status = "missed";
        else if (percentage < 80) status = "behind";

        // Calculate fine amount if there's a deficit and the habit has a fine configured
        const deficit = Math.max(0, adjustedRequired - completedCount);
        let fineAmount = 0;
        if (deficit > 0 && habit.fine && habit.fine.basis === "weekly" && periodName === "weekly") {
          fineAmount = deficit * habit.fine.amount;
        }

        allStatuses.push({
          habitName: `${habit.name} (${req.value} ${periodName})`,
          completed: completedCount,
          originalRequired: req.frequency,
          adjustedRequired,
          oocCount: appliedOOC, // Use applied OOC instead of total count
          percentage: Math.min(percentage, 100),
          status,
          fineAmount,
          period: periodName,
          key: `${habit.id}-${req.value}-${req.period}-${req.frequency}`
        });
      });
    });
    
    return allStatuses;
  };

  // Calculate weekly fines for the last 4 weeks
  const getWeeklyFines = (): WeeklyFine[] => {
    const weeks: WeeklyFine[] = [];
    const today = new Date();
    
    for (let i = 0; i < 4; i++) {
      const weekDate = new Date(today);
      weekDate.setDate(today.getDate() - (i * 7));
      
      const weekStart = getWeekStart(weekDate);
      const weekEnd = getWeekEnd(weekDate);
      const weekKey = weekStart.toISOString().split('T')[0];
      
      let totalAmount = 0;
      const habitFines: { name: string; amount: number; deficit: number }[] = [];
      
      habits.forEach(habit => {
        if (!habit.fine || habit.fine.basis !== "weekly" || !habit.trackingRequirements) return;
        
        habit.trackingRequirements.forEach(req => {
          if (req.period !== "weekly") return;
          
          const periodEntries = entries?.filter(entry => {
            const entryDate = new Date(entry.date);
            return entryDate >= weekStart && entryDate <= weekEnd;
          }) || [];

          const completedCount = periodEntries.filter(entry => {
            const value = entry.habitValues[habit.name];
            return value === req.value;
          }).length;

          const oocCount = getOOCCount(habit, entries, weekStart, weekEnd);
          
          // Apply allowance cap for weekly fine calculations (no OOC reduction for weekly since allowance is yearly only)
          let allowedOOC = 0;
          // Since allowance is yearly only, no reduction for weekly fines
          const appliedOOC = Math.min(oocCount, allowedOOC);
          const adjustedRequired = Math.max(0, req.frequency - appliedOOC);
          const deficit = Math.max(0, adjustedRequired - completedCount);
          
          if (deficit > 0 && habit.fine) {
            const amount = deficit * habit.fine.amount;
            totalAmount += amount;
            habitFines.push({
              name: `${habit.name} (${req.value})`,
              amount,
              deficit
            });
          }
        });
      });
      
      weeks.push({
        weekStart: weekStart.toLocaleDateString(),
        weekEnd: weekEnd.toLocaleDateString(), 
        totalAmount,
        habits: habitFines,
        paymentStatus: weeklyPayments[weekKey] || "unpaid"
      });
    }
    
    return weeks.filter(week => week.totalAmount > 0);
  };

  const handlePaymentStatusChange = (weekKey: string, status: "paid" | "unpaid") => {
    setWeeklyPayments(prev => ({
      ...prev,
      [weekKey]: status
    }));
  };

  const weeklyStatus = getFlexibleHabitStatus();
  const weeklyFines = getWeeklyFines();
  const missedHabits = weeklyStatus.filter(h => h.status === "missed");
  const behindHabits = weeklyStatus.filter(h => h.status === "behind");
  const onTrackHabits = weeklyStatus.filter(h => h.status === "on-track");

  const generateFineMessage = (habit: WeeklyHabitStatus) => {
    const oocMessage = habit.oocCount > 0 
      ? ` (Usually need ${habit.originalRequired}, but due to ${habit.oocCount} out-of-control miss${habit.oocCount > 1 ? 'es' : ''} you need ${habit.adjustedRequired})`
      : '';
    
    const deficit = habit.adjustedRequired - habit.completed;
    return `You're ${deficit} ${deficit === 1 ? 'session' : 'sessions'} behind on ${habit.habitName}${oocMessage}`;
  };

  return (
    <div className="space-y-6">
      {/* SECTION 1: Critical Alerts - FIRST */}
      {missedHabits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-destructive">🚨 Critical Alerts</CardTitle>
            <p className="text-sm text-muted-foreground">
              These habits need immediate attention.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {missedHabits.map((habit) => (
              <Alert key={habit.key} className="border-destructive">
                <AlertDescription>
                  <strong>{generateFineMessage(habit)}</strong> - You've completed {habit.percentage.toFixed(0)}% of your adjusted goal.
                  {habit.fineAmount > 0 && (
                    <span className="block mt-1 text-sm">Fine: ₹{habit.fineAmount}</span>
                  )}
                </AlertDescription>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

      {/* SECTION 2: Warnings - SECOND */}
      {behindHabits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-warning">⚠️ Warnings</CardTitle>
            <p className="text-sm text-muted-foreground">
              These habits are falling behind but can still be recovered.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {behindHabits.map((habit) => (
              <Alert key={habit.key} className="border-warning">
                <AlertDescription>
                  {generateFineMessage(habit)} - You're at {habit.percentage.toFixed(0)}% of your adjusted goal.
                  {habit.fineAmount > 0 && (
                    <span className="block mt-1 text-sm">Potential fine: ₹{habit.fineAmount}</span>
                  )}
                </AlertDescription>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

      {/* SECTION 3: Weekly Habit Performance - THIRD */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Habit Performance</CardTitle>
          <p className="text-sm text-muted-foreground">
            Track your progress with adjusted requirements accounting for out-of-control misses.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {weeklyStatus.map((habit) => (
            <div key={habit.key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <span className="font-medium">{habit.habitName}</span>
                  {habit.oocCount > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Adjusted: {habit.adjustedRequired} required (originally {habit.originalRequired}, reduced by {habit.oocCount} out-of-control miss{habit.oocCount > 1 ? 'es' : ''})
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={
                    habit.status === "on-track" ? "default" :
                    habit.status === "behind" ? "secondary" : "destructive"
                  }>
                    {habit.completed}/{habit.adjustedRequired}
                  </Badge>
                  {habit.fineAmount > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      Fine: ₹{habit.fineAmount}
                    </Badge>
                  )}
                </div>
              </div>
              <Progress value={habit.percentage} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {habit.percentage.toFixed(0)}% complete ({habit.completed} of {habit.adjustedRequired} sessions)
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* SECTION 4: Weekly Fines - FOURTH */}
      {weeklyFines.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>💰 Weekly Fines</CardTitle>
            <p className="text-sm text-muted-foreground">
              Track your weekly fines and payment status.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {weeklyFines.map((week, index) => {
              const weekKey = new Date(week.weekStart).toISOString().split('T')[0];
              return (
                <div key={weekKey} className={`p-4 border rounded-md space-y-3 ${week.paymentStatus === 'paid' ? 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800' : ''}`} data-testid={`fine-entry-${weekKey}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">
                        Week of {week.weekStart} - {week.weekEnd}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        Total Fine: ₹{week.totalAmount}
                      </p>
                    </div>
                    <Select
                      value={week.paymentStatus}
                      onValueChange={(value: "paid" | "unpaid") => handlePaymentStatusChange(weekKey, value)}
                    >
                      <SelectTrigger className="w-32" data-testid={`select-payment-status-${weekKey}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unpaid">Unpaid</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-2">
                    {week.habits.map((habitFine, habitIndex) => (
                      <div key={habitIndex} className="flex items-center justify-between text-sm">
                        <span>{habitFine.name} ({habitFine.deficit} missed)</span>
                        <span className="font-medium">₹{habitFine.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* SECTION 5: On Track Habits - SUCCESS SECTION */}
      {onTrackHabits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-success">✅ On Track</CardTitle>
            <p className="text-sm text-muted-foreground">
              Great job! These habits are meeting your adjusted goals.
            </p>
          </CardHeader>
          <CardContent className="space-y-2">
            {onTrackHabits.map((habit) => (
              <div key={habit.key} className="flex items-center justify-between p-2 bg-success/10 rounded-md">
                <div>
                  <span>{habit.habitName}</span>
                  {habit.oocCount > 0 && (
                    <span className="text-xs text-muted-foreground block">
                      ({habit.adjustedRequired} required after {habit.oocCount} OOC)
                    </span>
                  )}
                </div>
                <Badge variant="default">{habit.percentage.toFixed(0)}% Complete</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {habits.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">
              No habits configured yet. Go to Settings to add habits to track!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}