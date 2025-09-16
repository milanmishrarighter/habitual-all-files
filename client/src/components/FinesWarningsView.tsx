import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";

type TrackingRequirement = {
  value: string;
  period: "weekly" | "monthly" | "yearly";
  frequency: number;
  description?: string;
};

type HabitDefinition = {
  id: string;
  name: string;
  possibleValues: string[];
  trackingRequirements: TrackingRequirement[];
};

type JournalEntry = {
  id: string;
  date: string;
  content: string;
  emoji?: string;
  habitValues: Record<string, string>;
};

type WeeklyHabitStatus = {
  habitName: string;
  completed: number;
  required: number;
  percentage: number;
  status: "on-track" | "behind" | "missed";
  key?: string;
};

type FinesWarningsViewProps = {
  habits: HabitDefinition[];
  entries: JournalEntry[];
};

export default function FinesWarningsView({ habits, entries }: FinesWarningsViewProps) {
  const getFlexibleHabitStatus = (): WeeklyHabitStatus[] => {
    const today = new Date();
    const allStatuses: WeeklyHabitStatus[] = [];
    
    habits.forEach(habit => {
      habit.trackingRequirements.forEach(req => {
        let startDate: Date;
        let periodName: string;
        
        if (req.period === "weekly") {
          startDate = new Date(today);
          startDate.setDate(today.getDate() - today.getDay()); // Start on Sunday
          periodName = "weekly";
        } else if (req.period === "monthly") {
          startDate = new Date(today.getFullYear(), today.getMonth(), 1);
          periodName = "monthly";
        } else {
          startDate = new Date(today.getFullYear(), 0, 1);
          periodName = "yearly";
        }

        const periodEntries = entries.filter(entry => {
          const entryDate = new Date(entry.date);
          return entryDate >= startDate && entryDate <= today;
        });

        const completedCount = periodEntries.filter(entry => {
          const value = entry.habitValues[habit.name];
          return value === req.value;
        }).length;

        const percentage = (completedCount / req.frequency) * 100;
        
        let status: "on-track" | "behind" | "missed" = "on-track";
        if (percentage < 50) status = "missed";
        else if (percentage < 80) status = "behind";

        allStatuses.push({
          habitName: `${habit.name} (${req.value} ${periodName})`,
          completed: completedCount,
          required: req.frequency,
          percentage: Math.min(percentage, 100),
          status,
          key: `${habit.id}-${req.value}-${req.period}-${req.frequency}` // Add unique key
        });
      });
    });
    
    return allStatuses;
  };

  const weeklyStatus = getFlexibleHabitStatus();
  const missedHabits = weeklyStatus.filter(h => h.status === "missed");
  const behindHabits = weeklyStatus.filter(h => h.status === "behind");
  const onTrackHabits = weeklyStatus.filter(h => h.status === "on-track");

  const generateFineMessage = (habit: WeeklyHabitStatus) => {
    const deficit = habit.required - habit.completed;
    return `You're ${deficit} ${deficit === 1 ? 'session' : 'sessions'} behind on ${habit.habitName}`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Weekly Habit Performance</CardTitle>
          <p className="text-sm text-muted-foreground">
            Track your progress and see which habits need more attention this week.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {weeklyStatus.map((habit) => (
            <div key={habit.key || habit.habitName} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium">{habit.habitName}</span>
                <Badge variant={
                  habit.status === "on-track" ? "default" :
                  habit.status === "behind" ? "secondary" : "destructive"
                }>
                  {habit.completed}/{habit.required}
                </Badge>
              </div>
              <Progress value={habit.percentage} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {habit.percentage.toFixed(0)}% complete ({habit.completed} of {habit.required} sessions)
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {missedHabits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-destructive">🚨 Critical Fines</CardTitle>
            <p className="text-sm text-muted-foreground">
              These habits are significantly behind schedule and need immediate attention.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {missedHabits.map((habit) => (
              <Alert key={habit.key || habit.habitName} className="border-destructive">
                <AlertDescription>
                  <strong>{generateFineMessage(habit)}</strong> - You've only completed {habit.percentage.toFixed(0)}% of your weekly goal.
                </AlertDescription>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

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
              <Alert key={habit.key || habit.habitName} className="border-warning">
                <AlertDescription>
                  {generateFineMessage(habit)} - You're at {habit.percentage.toFixed(0)}% of your weekly goal.
                </AlertDescription>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

      {onTrackHabits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-success">✅ On Track</CardTitle>
            <p className="text-sm text-muted-foreground">
              Great job! These habits are meeting or exceeding your goals.
            </p>
          </CardHeader>
          <CardContent className="space-y-2">
            {onTrackHabits.map((habit) => (
              <div key={habit.key || habit.habitName} className="flex items-center justify-between p-2 bg-success/10 rounded-md">
                <span>{habit.habitName}</span>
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