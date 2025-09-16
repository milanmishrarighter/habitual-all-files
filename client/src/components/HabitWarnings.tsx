import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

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

type HabitWarning = {
  habitName: string;
  message: string;
  severity: "info" | "warning" | "error";
  remaining: number;
  total: number;
};

type HabitWarningsProps = {
  habits: HabitDefinition[];
  entries: JournalEntry[];
};

export default function HabitWarnings({ habits, entries }: HabitWarningsProps) {
  const generateWarnings = (): HabitWarning[] => {
    const today = new Date();
    const warnings: HabitWarning[] = [];

    habits.forEach(habit => {
      if (!habit.trackingRequirements) return;
      habit.trackingRequirements.forEach(req => {
        let startDate: Date;
        let periodName: string;
        
        if (req.period === "weekly") {
          startDate = new Date(today);
          startDate.setDate(today.getDate() - today.getDay()); // Start on Sunday
          periodName = "week";
        } else if (req.period === "monthly") {
          startDate = new Date(today.getFullYear(), today.getMonth(), 1);
          periodName = "month";
        } else {
          startDate = new Date(today.getFullYear(), 0, 1);
          periodName = "year";
        }

        const periodEntries = entries.filter(entry => {
          const entryDate = new Date(entry.date);
          return entryDate >= startDate && entryDate <= today;
        });

        const completedCount = periodEntries.filter(entry => {
          const value = entry.habitValues[habit.name];
          return value === req.value;
        }).length;

        const remaining = Math.max(0, req.frequency - completedCount);
        
        if (remaining > 0) {
          let severity: "info" | "warning" | "error";
          let message: string;
          
          const percentage = (completedCount / req.frequency) * 100;
          
          if (percentage < 30) {
            severity = "error";
            if (req.value.toLowerCase().includes("bare minimum") || req.value.toLowerCase().includes("minimal")) {
              message = `${habit.name} is at ${req.value} ${completedCount} time${completedCount !== 1 ? 's' : ''} already this ${periodName}. You only have ${remaining} more ${req.value.toLowerCase()} left!`;
            } else {
              message = `${habit.name} is only due ${remaining} more time${remaining !== 1 ? 's' : ''} this ${periodName}`;
            }
          } else if (percentage < 70) {
            severity = "warning";
            message = `${habit.name} needs ${remaining} more ${req.value.toLowerCase()} this ${periodName}`;
          } else {
            severity = "info";
            message = `${habit.name}: ${remaining} more ${req.value.toLowerCase()} to complete this ${periodName}`;
          }

          warnings.push({
            habitName: habit.name,
            message,
            severity,
            remaining,
            total: req.frequency
          });
        }
      });
    });

    return warnings;
  };

  const warnings = generateWarnings();
  
  if (warnings.length === 0) {
    return null;
  }

  const errorWarnings = warnings.filter(w => w.severity === "error");
  const warningMessages = warnings.filter(w => w.severity === "warning");
  const infoMessages = warnings.filter(w => w.severity === "info");

  return (
    <div className="space-y-3">
      {errorWarnings.length > 0 && (
        <Alert className="border-destructive">
          <AlertDescription>
            <div className="space-y-1">
              {errorWarnings.map((warning, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{warning.message}</span>
                  <Badge variant="destructive" className="text-xs">
                    {warning.remaining}/{warning.total} left
                  </Badge>
                </div>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {warningMessages.length > 0 && (
        <Alert className="border-warning">
          <AlertDescription>
            <div className="space-y-1">
              {warningMessages.map((warning, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm">{warning.message}</span>
                  <Badge variant="secondary" className="text-xs">
                    {warning.remaining}/{warning.total} left
                  </Badge>
                </div>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {infoMessages.length > 0 && (
        <Alert>
          <AlertDescription>
            <div className="space-y-1">
              {infoMessages.map((warning, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{warning.message}</span>
                  <Badge variant="outline" className="text-xs">
                    {warning.remaining}/{warning.total} left
                  </Badge>
                </div>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}