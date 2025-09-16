import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
    trackingRequirements: [] as TrackingRequirement[]
  });
  const [editingHabit, setEditingHabit] = useState<HabitDefinition | null>(null);
  const [newValue, setNewValue] = useState("");
  const [newTracking, setNewTracking] = useState<{
    value: string;
    period: "weekly" | "monthly" | "yearly";
    frequency: number;
    description: string;
  }>({
    value: "",
    period: "weekly",
    frequency: 1,
    description: ""
  });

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
      trackingRequirements: newHabit.trackingRequirements
    });

    setNewHabit({
      name: "",
      possibleValues: ["Yes", "No"],
      trackingRequirements: []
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

  const addTrackingRequirement = () => {
    if (!newTracking.value || newTracking.frequency < 1) {
      alert("Please select a value and enter a valid frequency");
      return;
    }

    const requirement: TrackingRequirement = {
      value: newTracking.value,
      period: newTracking.period,
      frequency: newTracking.frequency,
      description: newTracking.description || undefined
    };

    setNewHabit(prev => ({
      ...prev,
      trackingRequirements: [...prev.trackingRequirements, requirement]
    }));

    setNewTracking({
      value: "",
      period: "weekly",
      frequency: 1,
      description: ""
    });
  };

  const removeTrackingRequirement = (index: number) => {
    setNewHabit(prev => ({
      ...prev,
      trackingRequirements: prev.trackingRequirements.filter((_, i) => i !== index)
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

          <div className="space-y-4">
            <Label>Tracking Requirements</Label>
            <div className="space-y-2 p-4 border rounded-md">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                <div>
                  <Label htmlFor="tracking-value">Value to Track</Label>
                  <Select value={newTracking.value} onValueChange={(value) => setNewTracking(prev => ({ ...prev, value }))}>
                    <SelectTrigger data-testid="select-tracking-value">
                      <SelectValue placeholder="Select value..." />
                    </SelectTrigger>
                    <SelectContent>
                      {newHabit.possibleValues.map(value => (
                        <SelectItem key={value} value={value}>{value}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="tracking-period">Period</Label>
                  <Select value={newTracking.period} onValueChange={(period: "weekly" | "monthly" | "yearly") => setNewTracking(prev => ({ ...prev, period }))}>
                    <SelectTrigger data-testid="select-tracking-period">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="tracking-frequency">Frequency</Label>
                  <Input
                    id="tracking-frequency"
                    type="number"
                    min="1"
                    value={newTracking.frequency}
                    onChange={(e) => setNewTracking(prev => ({ ...prev, frequency: parseInt(e.target.value) || 1 }))}
                    data-testid="input-tracking-frequency"
                  />
                </div>
                <div className="flex items-end">
                  <Button 
                    type="button" 
                    onClick={addTrackingRequirement}
                    size="sm"
                    data-testid="button-add-tracking"
                  >
                    Add
                  </Button>
                </div>
              </div>
              <div>
                <Label htmlFor="tracking-description">Description (optional)</Label>
                <Input
                  id="tracking-description"
                  placeholder="e.g., Heavy workout sessions"
                  value={newTracking.description}
                  onChange={(e) => setNewTracking(prev => ({ ...prev, description: e.target.value }))}
                  data-testid="input-tracking-description"
                />
              </div>
            </div>
            
            {newHabit.trackingRequirements.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Current Tracking Requirements:</p>
                {newHabit.trackingRequirements.map((req, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-md">
                    <span className="text-sm">
                      <strong>{req.value}</strong> - {req.frequency} times {req.period}
                      {req.description && <span className="text-muted-foreground"> ({req.description})</span>}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeTrackingRequirement(index)}
                      data-testid={`button-remove-tracking-${index}`}
                    >
                      ✕
                    </Button>
                  </div>
                ))}
              </div>
            )}
            
            <p className="text-xs text-muted-foreground">
              Define which values to track and how often they should occur. You can add multiple tracking requirements per habit.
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
                    <p className="text-sm text-muted-foreground">
                      Note: Use the Settings form to modify tracking requirements
                    </p>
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
                    <div className="space-y-2">
                      <h4 className="font-medium">{habit.name}</h4>
                      <div className="flex flex-wrap gap-1">
                        {habit.possibleValues.map(value => (
                          <Badge key={value} variant="outline" className="text-xs">
                            {value}
                          </Badge>
                        ))}
                      </div>
                      <div className="space-y-1">
                        {habit.trackingRequirements.map((req, index) => (
                          <p key={index} className="text-xs text-muted-foreground">
                            Track <strong>{req.value}</strong>: {req.frequency} times {req.period}
                            {req.description && ` (${req.description})`}
                          </p>
                        ))}
                        {habit.trackingRequirements.length === 0 && (
                          <p className="text-xs text-warning">No tracking requirements set</p>
                        )}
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