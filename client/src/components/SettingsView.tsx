import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type HabitDefinition = {
  id: string;
  name: string;
  possibleValues: string[];
  weeklyRequirement: string;
};

type SettingsViewProps = {
  habits: HabitDefinition[];
  onAddHabit: (habit: Omit<HabitDefinition, "id">) => void;
  onUpdateHabit: (habit: HabitDefinition) => void;
  onDeleteHabit: (habitId: string) => void;
};

export default function SettingsView({ habits, onAddHabit, onUpdateHabit, onDeleteHabit }: SettingsViewProps) {
  const [newHabit, setNewHabit] = useState({
    name: "",
    possibleValues: ["Yes", "No"],
    weeklyRequirement: "7"
  });
  const [editingHabit, setEditingHabit] = useState<HabitDefinition | null>(null);
  const [newValue, setNewValue] = useState("");

  const handleAddHabit = () => {
    if (!newHabit.name.trim()) {
      alert("Please enter a habit name");
      return;
    }
    
    if (newHabit.possibleValues.length === 0) {
      alert("Please add at least one possible value");
      return;
    }

    onAddHabit({
      name: newHabit.name.trim(),
      possibleValues: newHabit.possibleValues,
      weeklyRequirement: newHabit.weeklyRequirement
    });

    setNewHabit({
      name: "",
      possibleValues: ["Yes", "No"],
      weeklyRequirement: "7"
    });
  };

  const addValueToNewHabit = () => {
    if (newValue.trim() && !newHabit.possibleValues.includes(newValue.trim())) {
      setNewHabit(prev => ({
        ...prev,
        possibleValues: [...prev.possibleValues, newValue.trim()]
      }));
      setNewValue("");
    }
  };

  const removeValueFromNewHabit = (value: string) => {
    setNewHabit(prev => ({
      ...prev,
      possibleValues: prev.possibleValues.filter(v => v !== value)
    }));
  };

  const saveEditingHabit = () => {
    if (editingHabit) {
      onUpdateHabit(editingHabit);
      setEditingHabit(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Habit</CardTitle>
          <p className="text-sm text-muted-foreground">
            Create a new habit to track in your daily entries.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="habit-name">Habit Name</Label>
            <Input
              id="habit-name"
              placeholder="e.g., Exercise, Reading, Meditation"
              value={newHabit.name}
              onChange={(e) => setNewHabit(prev => ({ ...prev, name: e.target.value }))}
              data-testid="input-habit-name"
            />
          </div>

          <div className="space-y-2">
            <Label>Possible Values</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add a value (e.g., Minimal, Bare minimum)"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addValueToNewHabit()}
                data-testid="input-new-value"
              />
              <Button 
                type="button" 
                onClick={addValueToNewHabit}
                data-testid="button-add-value"
              >
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {newHabit.possibleValues.map(value => (
                <Badge 
                  key={value} 
                  variant="secondary" 
                  className="cursor-pointer hover-elevate"
                  onClick={() => removeValueFromNewHabit(value)}
                  data-testid={`badge-value-${value.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {value} ✕
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="weekly-requirement">Weekly Requirement</Label>
            <Input
              id="weekly-requirement"
              type="number"
              min="1"
              max="7"
              value={newHabit.weeklyRequirement}
              onChange={(e) => setNewHabit(prev => ({ ...prev, weeklyRequirement: e.target.value }))}
              data-testid="input-weekly-requirement"
            />
            <p className="text-xs text-muted-foreground">
              How many times per week should this habit be completed?
            </p>
          </div>

          <Button onClick={handleAddHabit} data-testid="button-add-habit">
            Add Habit
          </Button>
        </CardContent>
      </Card>

      {habits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Existing Habits</CardTitle>
            <p className="text-sm text-muted-foreground">
              Manage your current habit definitions.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {habits.map((habit, index) => (
              <div key={habit.id}>
                {editingHabit?.id === habit.id ? (
                  <div className="space-y-4 p-4 bg-muted rounded-md">
                    <Input
                      value={editingHabit.name}
                      onChange={(e) => setEditingHabit({ ...editingHabit, name: e.target.value })}
                    />
                    <Input
                      type="number"
                      min="1"
                      max="7"
                      value={editingHabit.weeklyRequirement}
                      onChange={(e) => setEditingHabit({ ...editingHabit, weeklyRequirement: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={saveEditingHabit}>
                        Save
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingHabit(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-4 bg-card rounded-md border">
                    <div className="space-y-1">
                      <h4 className="font-medium">{habit.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        Goal: {habit.weeklyRequirement}/week
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {habit.possibleValues.map(value => (
                          <Badge key={value} variant="outline" className="text-xs">
                            {value}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingHabit(habit)}
                        data-testid={`button-edit-habit-${habit.id}`}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => onDeleteHabit(habit.id)}
                        data-testid={`button-delete-habit-${habit.id}`}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                )}
                {index < habits.length - 1 && <Separator className="my-4" />}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}