import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type HabitDefinition = {
  id: string;
  name: string;
  possibleValues: string[];
  weeklyRequirement: string;
};

type HabitTrackerFormProps = {
  habits: HabitDefinition[];
  habitValues: Record<string, string>;
  onHabitValueChange: (habitName: string, value: string) => void;
};

export default function HabitTrackerForm({ habits, habitValues, onHabitValueChange }: HabitTrackerFormProps) {
  if (habits.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">
            No habits configured yet. Go to Settings to add your first habit!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Habit Tracking</CardTitle>
        <p className="text-sm text-muted-foreground">
          Track your habits for today. Each habit can be set to different values.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {habits.map((habit) => (
          <div key={habit.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor={`habit-${habit.id}`} className="font-medium">
                {habit.name}
              </Label>
              <Badge variant="secondary" className="text-xs">
                Goal: {habit.weeklyRequirement}/week
              </Badge>
            </div>
            <Select
              value={habitValues[habit.name] || ""}
              onValueChange={(value) => onHabitValueChange(habit.name, value)}
            >
              <SelectTrigger data-testid={`select-habit-${habit.name.toLowerCase().replace(/\s+/g, '-')}`}>
                <SelectValue placeholder="Select value..." />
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
        ))}
      </CardContent>
    </Card>
  );
}