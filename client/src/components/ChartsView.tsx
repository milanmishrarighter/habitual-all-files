import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, Target, Zap, TrendingUp, CheckCircle } from "lucide-react";
import type { HabitDefinition, JournalEntry } from "@shared/schema";

type ChartsViewProps = {
  entries: JournalEntry[];
  habits: HabitDefinition[];
};

export default function ChartsView({ entries, habits }: ChartsViewProps) {
  // Helper to format dates consistently (local date format)
  const formatLocalDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Calculate days left in year and year progress
  const getYearProgress = () => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const startOfYear = new Date(currentYear, 0, 1); // January 1st
    const endOfYear = new Date(currentYear, 11, 31); // December 31st
    
    const daysInYear = Math.floor((endOfYear.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const daysPassed = Math.floor((now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const daysLeft = Math.max(0, daysInYear - daysPassed);
    const progressPercent = Math.min((daysPassed / daysInYear) * 100, 100);
    
    return {
      daysLeft,
      progressPercent
    };
  };

  // Calculate yearly goal progress for each habit
  const getYearlyGoalProgress = () => {
    const currentYear = new Date().getFullYear();
    const yearStr = String(currentYear);
    const yearEntries = entries.filter(entry => {
      // Use string-based year check to avoid timezone issues
      return typeof entry.date === 'string' && entry.date.startsWith(`${yearStr}-`);
    });

    return habits.map(habit => {
      if (!habit.yearlyGoal) {
        return {
          habitName: habit.name,
          hasGoal: false,
          target: 0,
          achieved: 0,
          progress: 0,
          color: habit.color || "#3b82f6"
        };
      }

      const positiveEntries = yearEntries.filter(entry => {
        const value = entry.habitValues[habit.name];
        return value && habit.yearlyGoal!.positiveValues.includes(value);
      });

      const achieved = positiveEntries.length;
      const target = habit.yearlyGoal.target;
      const progress = target > 0 ? Math.min((achieved / target) * 100, 100) : 0;

      return {
        habitName: habit.name,
        hasGoal: true,
        target,
        achieved,
        progress,
        color: habit.color || "#3b82f6"
      };
    }).filter(goal => goal.hasGoal);
  };

  // Calculate current streaks for each habit
  const getHabitStreaks = () => {
    return habits.map(habit => {
      if (!habit.yearlyGoal || !habit.yearlyGoal.positiveValues || habit.yearlyGoal.positiveValues.length === 0) {
        return {
          habitName: habit.name,
          currentStreak: 0,
          longestStreak: 0,
          color: habit.color || "#3b82f6"
        };
      }

      // Create a map of entry dates for fast lookup using consistent date format
      const entryMap = new Map<string, string>();
      entries.forEach(entry => {
        const value = entry.habitValues[habit.name];
        if (value) {
          entryMap.set(entry.date, value); // Assuming entry.date is already in YYYY-MM-DD format
        }
      });

      let currentStreak = 0;
      let longestStreak = 0;

      // Calculate current streak (consecutive days from today backward)
      const today = new Date();
      let streakBroken = false;
      
      for (let i = 0; i < 365 && !streakBroken; i++) {
        const checkDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
        const dateStr = formatLocalDate(checkDate);
        
        const value = entryMap.get(dateStr);
        const isPositive = value && habit.yearlyGoal!.positiveValues.includes(value);
        
        if (isPositive) {
          currentStreak++;
        } else {
          streakBroken = true; // Stop current streak on first non-positive day
        }
      }

      // Calculate longest streak by finding consecutive sequences
      const allDates = Array.from(entryMap.keys()).sort();
      let tempStreak = 0;
      let lastDate: Date | null = null;

      for (const dateStr of allDates) {
        const currentDate = new Date(dateStr);
        const value = entryMap.get(dateStr);
        const isPositive = value && habit.yearlyGoal!.positiveValues.includes(value);

        if (isPositive) {
          if (lastDate === null || (currentDate.getTime() - lastDate.getTime()) === 24 * 60 * 60 * 1000) {
            // Consecutive day
            tempStreak++;
            longestStreak = Math.max(longestStreak, tempStreak);
          } else {
            // Gap found, restart streak
            tempStreak = 1;
          }
          lastDate = currentDate;
        } else {
          tempStreak = 0;
          lastDate = null;
        }
      }

      return {
        habitName: habit.name,
        currentStreak,
        longestStreak,
        color: habit.color || "#3b82f6"
      };
    });
  };

  const { daysLeft, progressPercent } = getYearProgress();
  const yearlyGoals = getYearlyGoalProgress();
  const habitStreaks = getHabitStreaks();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Analytics Dashboard
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Track your yearly progress, streaks, and remaining time to achieve your goals.
          </p>
        </CardHeader>
      </Card>

      {/* Days Left in Year */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Year Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-3">
            <div className="text-4xl font-bold text-primary" data-testid="text-days-left">
              {daysLeft}
            </div>
            <p className="text-lg text-muted-foreground">
              {daysLeft === 1 ? 'Day' : 'Days'} left in {new Date().getFullYear()}
            </p>
            <div className="w-full bg-secondary rounded-full h-3">
              <div 
                className="bg-primary h-3 rounded-full transition-all"
                style={{ 
                  width: `${progressPercent}%` 
                }}
                data-testid="progress-year"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {Math.round(progressPercent)}% of the year completed
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Yearly Goal Progress */}
      {yearlyGoals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Yearly Goal Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {yearlyGoals.map((goal, index) => (
              <div key={index} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full border border-border flex-shrink-0"
                      style={{ backgroundColor: goal.color }}
                      data-testid={`goal-color-${goal.habitName.toLowerCase()}`}
                    />
                    <h4 className="font-medium">{goal.habitName}</h4>
                  </div>
                  <Badge 
                    variant={goal.progress >= 100 ? "default" : goal.progress >= 70 ? "secondary" : "outline"}
                    data-testid={`badge-goal-progress-${goal.habitName.toLowerCase()}`}
                  >
                    {goal.achieved}/{goal.target}
                  </Badge>
                </div>
                
                <Progress 
                  value={goal.progress} 
                  className="h-3"
                  data-testid={`progress-goal-${goal.habitName.toLowerCase()}`}
                />
                
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Progress: {goal.progress.toFixed(1)}%</span>
                  <span className="flex items-center gap-1">
                    {goal.progress >= 100 ? (
                      <>
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Goal achieved!
                      </>
                    ) : (
                      `${goal.target - goal.achieved} more needed`
                    )}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Habit Streaks */}
      {habitStreaks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Current Streaks
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {habitStreaks.map((streak, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded-full border border-border flex-shrink-0"
                    style={{ backgroundColor: streak.color }}
                    data-testid={`streak-color-${streak.habitName.toLowerCase()}`}
                  />
                  <div>
                    <h4 className="font-medium">{streak.habitName}</h4>
                    <p className="text-sm text-muted-foreground">
                      Best streak: {streak.longestStreak} days
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div 
                    className={`text-2xl font-bold ${streak.currentStreak > 0 ? 'text-primary' : 'text-muted-foreground'}`}
                    data-testid={`text-current-streak-${streak.habitName.toLowerCase()}`}
                  >
                    {streak.currentStreak}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {streak.currentStreak === 1 ? 'day' : 'days'}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {habits.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="space-y-3">
              <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground" />
              <h3 className="text-lg font-medium">No Habits to Track</h3>
              <p className="text-muted-foreground">
                Add habits in Settings to see your yearly progress and streaks.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {yearlyGoals.length === 0 && habits.length > 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="space-y-3">
              <Target className="h-12 w-12 mx-auto text-muted-foreground" />
              <h3 className="text-lg font-medium">Set Yearly Goals</h3>
              <p className="text-muted-foreground">
                Configure yearly goals for your habits in Settings to track your progress.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}