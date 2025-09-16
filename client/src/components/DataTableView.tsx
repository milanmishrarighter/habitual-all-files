import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { HabitDefinition, JournalEntry } from "@shared/schema";

type DataTableViewProps = {
  entries: JournalEntry[];
  habits: HabitDefinition[];
  onEditEntry: (entry: JournalEntry) => void;
};

export default function DataTableView({ entries, habits, onEditEntry }: DataTableViewProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getHabitValueBadgeVariant = (value: string) => {
    const lowerValue = value.toLowerCase();
    if (lowerValue.includes('yes') || lowerValue.includes('completed')) {
      return "default";
    } else if (lowerValue.includes('no') || lowerValue.includes('missed')) {
      return "destructive";
    } else {
      return "secondary";
    }
  };

  if (entries.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">
            No journal entries yet. Start by creating your first entry!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Journal Entries & Habit Data</CardTitle>
          <p className="text-sm text-muted-foreground">
            View all your journal entries and habit tracking data organized by date.
          </p>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px] w-full">
            <div className="space-y-4">
              {entries.map((entry) => (
                <Card key={entry.id} className="relative">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {formatDate(entry.date)}
                      </CardTitle>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEditEntry(entry)}
                        data-testid={`button-edit-${entry.id}`}
                      >
                        Edit
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Journal Content:</h4>
                      <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                        {entry.content.length > 200 
                          ? `${entry.content.substring(0, 200)}...` 
                          : entry.content}
                      </p>
                    </div>
                    
                    {habits.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Habits:</h4>
                        <div className="flex flex-wrap gap-2">
                          {habits.map((habit) => {
                            const value = entry.habitValues[habit.name] || "Not set";
                            return (
                              <div key={habit.name} className="flex items-center gap-2">
                                <div className="flex items-center gap-2">
                                  <div 
                                    className="w-3 h-3 rounded-full border border-border flex-shrink-0"
                                    style={{ backgroundColor: habit.color || "#3b82f6" }}
                                    data-testid={`data-habit-color-${habit.name.toLowerCase()}`}
                                  />
                                  <span className="text-sm">{habit.name}:</span>
                                </div>
                                <Badge
                                  variant={getHabitValueBadgeVariant(value)}
                                  data-testid={`badge-habit-${habit.name.toLowerCase().replace(/\s+/g, '-')}-${entry.id}`}
                                >
                                  {value}
                                </Badge>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}