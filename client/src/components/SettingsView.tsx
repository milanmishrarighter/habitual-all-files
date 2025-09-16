import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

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
    trackingRequirements: [] as TrackingRequirement[],
    oocConfig: { enabled: false } as OOCConfig,
    yearlyGoal: undefined as YearlyGoal | undefined,
    fine: undefined as FineConfig | undefined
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
  
  const [showYearlyGoal, setShowYearlyGoal] = useState(false);
  const [showFine, setShowFine] = useState(false);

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
      trackingRequirements: newHabit.trackingRequirements,
      oocConfig: newHabit.oocConfig,
      yearlyGoal: showYearlyGoal && newHabit.yearlyGoal?.target ? newHabit.yearlyGoal : undefined,
      fine: showFine && newHabit.fine?.amount ? newHabit.fine : undefined
    });

    setNewHabit({
      name: "",
      possibleValues: ["Yes", "No"],
      trackingRequirements: [],
      oocConfig: { enabled: false },
      yearlyGoal: undefined,
      fine: undefined
    });
    setShowYearlyGoal(false);
    setShowFine(false);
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
            <Separator />
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="ooc-enabled">Out of Control Miss</Label>
                <Switch
                  id="ooc-enabled"
                  checked={newHabit.oocConfig.enabled}
                  onCheckedChange={(checked) => setNewHabit(prev => ({
                    ...prev,
                    oocConfig: { ...prev.oocConfig, enabled: checked }
                  }))}
                  data-testid="switch-ooc-enabled"
                />
              </div>
              
              {newHabit.oocConfig.enabled && (
                <div className="space-y-3 p-4 border rounded-md">
                  <p className="text-sm text-muted-foreground">
                    Configure allowances for out-of-control misses (sickness, emergencies, etc.)
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <Label htmlFor="ooc-weekly">Weekly Allowance</Label>
                      <Input
                        id="ooc-weekly"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={newHabit.oocConfig.allowance?.weekly || ""}
                        onChange={(e) => setNewHabit(prev => ({
                          ...prev,
                          oocConfig: {
                            ...prev.oocConfig,
                            allowance: {
                              ...prev.oocConfig.allowance,
                              weekly: parseInt(e.target.value) || undefined
                            }
                          }
                        }))}
                        data-testid="input-ooc-weekly"
                      />
                    </div>
                    <div>
                      <Label htmlFor="ooc-monthly">Monthly Allowance</Label>
                      <Input
                        id="ooc-monthly"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={newHabit.oocConfig.allowance?.monthly || ""}
                        onChange={(e) => setNewHabit(prev => ({
                          ...prev,
                          oocConfig: {
                            ...prev.oocConfig,
                            allowance: {
                              ...prev.oocConfig.allowance,
                              monthly: parseInt(e.target.value) || undefined
                            }
                          }
                        }))}
                        data-testid="input-ooc-monthly"
                      />
                    </div>
                    <div>
                      <Label htmlFor="ooc-yearly">Yearly Allowance</Label>
                      <Input
                        id="ooc-yearly"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={newHabit.oocConfig.allowance?.yearly || ""}
                        onChange={(e) => setNewHabit(prev => ({
                          ...prev,
                          oocConfig: {
                            ...prev.oocConfig,
                            allowance: {
                              ...prev.oocConfig.allowance,
                              yearly: parseInt(e.target.value) || undefined
                            }
                          }
                        }))}
                        data-testid="input-ooc-yearly"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <Separator />
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="yearly-goal-enabled">Yearly Goal</Label>
                <Switch
                  id="yearly-goal-enabled"
                  checked={showYearlyGoal}
                  onCheckedChange={setShowYearlyGoal}
                  data-testid="switch-yearly-goal-enabled"
                />
              </div>
              
              {showYearlyGoal && (
                <div className="space-y-3 p-4 border rounded-md">
                  <div>
                    <Label htmlFor="yearly-target">Yearly Target</Label>
                    <Input
                      id="yearly-target"
                      type="number"
                      min="1"
                      placeholder="365"
                      value={newHabit.yearlyGoal?.target || ""}
                      onChange={(e) => setNewHabit(prev => ({
                        ...prev,
                        yearlyGoal: {
                          target: parseInt(e.target.value) || 1,
                          positiveValues: prev.yearlyGoal?.positiveValues || []
                        }
                      }))}
                      data-testid="input-yearly-target"
                    />
                    <p className="text-xs text-muted-foreground">How many positive days per year</p>
                  </div>
                  
                  <div>
                    <Label>Positive Values</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {newHabit.possibleValues.map(value => (
                        <div key={value} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`positive-${value}`}
                            checked={newHabit.yearlyGoal?.positiveValues.includes(value) || false}
                            onChange={(e) => {
                              const positiveValues = newHabit.yearlyGoal?.positiveValues || [];
                              const updatedValues = e.target.checked
                                ? [...positiveValues, value]
                                : positiveValues.filter(v => v !== value);
                              
                              setNewHabit(prev => ({
                                ...prev,
                                yearlyGoal: {
                                  target: prev.yearlyGoal?.target || 1,
                                  positiveValues: updatedValues
                                }
                              }));
                            }}
                            data-testid={`checkbox-positive-${value}`}
                          />
                          <Label htmlFor={`positive-${value}`} className="text-sm">{value}</Label>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">Select which values count as positive</p>
                  </div>
                </div>
              )}
            </div>
            
            <Separator />
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="fine-enabled">Fine Amount</Label>
                <Switch
                  id="fine-enabled"
                  checked={showFine}
                  onCheckedChange={setShowFine}
                  data-testid="switch-fine-enabled"
                />
              </div>
              
              {showFine && (
                <div className="space-y-3 p-4 border rounded-md">
                  <div>
                    <Label htmlFor="fine-amount">Amount (₹)</Label>
                    <Input
                      id="fine-amount"
                      type="number"
                      min="1"
                      placeholder="100"
                      value={newHabit.fine?.amount || ""}
                      onChange={(e) => setNewHabit(prev => ({
                        ...prev,
                        fine: {
                          amount: parseInt(e.target.value) || 1,
                          basis: prev.fine?.basis || "weekly"
                        }
                      }))}
                      data-testid="input-fine-amount"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="fine-basis">Fine Basis</Label>
                    <Select 
                      value={newHabit.fine?.basis || "weekly"} 
                      onValueChange={(basis: "weekly" | "yearly") => setNewHabit(prev => ({
                        ...prev,
                        fine: {
                          amount: prev.fine?.amount || 1,
                          basis
                        }
                      }))}
                    >
                      <SelectTrigger data-testid="select-fine-basis">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">Per Week</SelectItem>
                        <SelectItem value="yearly">Per Year</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">When to apply the fine</p>
                  </div>
                </div>
              )}
            </div>
            
            <Separator />
            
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
                        
                        {habit.oocConfig.enabled && (
                          <p className="text-xs text-muted-foreground">
                            Out of Control: {habit.oocConfig.allowance?.weekly || 0} weekly, {habit.oocConfig.allowance?.monthly || 0} monthly, {habit.oocConfig.allowance?.yearly || 0} yearly
                          </p>
                        )}
                        
                        {habit.yearlyGoal && (
                          <p className="text-xs text-muted-foreground">
                            Yearly Goal: {habit.yearlyGoal.target} positive days ({habit.yearlyGoal.positiveValues.join(', ')})
                          </p>
                        )}
                        
                        {habit.fine && (
                          <p className="text-xs text-muted-foreground">
                            Fine: ₹{habit.fine.amount} per {habit.fine.basis}
                          </p>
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