import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { JournalEntry, HabitDefinition } from "@shared/schema";

type OverwriteConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingEntry: JournalEntry;
  newEntry: {
    date: string;
    content: string;
    emoji?: string;
    habitValues: Record<string, string>;
  };
  habits: HabitDefinition[];
  onConfirm: () => void;
  onCancel: () => void;
};

export default function OverwriteConfirmDialog({
  open,
  onOpenChange,
  existingEntry,
  newEntry,
  habits,
  onConfirm,
  onCancel
}: OverwriteConfirmDialogProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Entry Already Exists</AlertDialogTitle>
          <AlertDialogDescription>
            An entry already exists for <strong>{formatDate(existingEntry.date)}</strong>. 
            Do you want to overwrite it with your new entry?
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Existing Entry Preview */}
            <Card className="border-destructive/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-destructive">📖 Current Entry</CardTitle>
                <p className="text-xs text-muted-foreground">This will be replaced</p>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Existing Emoji */}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Mood:</span>
                  <span className="text-lg">{existingEntry.emoji || '😐'}</span>
                </div>

                {/* Existing Content */}
                <div>
                  <p className="text-sm font-medium mb-1">Journal Entry:</p>
                  <div className="bg-muted p-2 rounded-md text-sm max-h-24 overflow-y-auto">
                    {existingEntry.content || <em className="text-muted-foreground">No content</em>}
                  </div>
                </div>

                {/* Existing Habits */}
                <div>
                  <p className="text-sm font-medium mb-2">Habits:</p>
                  <div className="space-y-1">
                    {habits.map(habit => (
                      <div key={habit.id} className="flex items-center justify-between text-xs">
                        <span>{habit.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {existingEntry.habitValues[habit.name] || 'Not set'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* New Entry Preview */}
            <Card className="border-green-500/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-green-600 dark:text-green-400">✨ New Entry</CardTitle>
                <p className="text-xs text-muted-foreground">This will replace the current entry</p>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* New Emoji */}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Mood:</span>
                  <span className="text-lg">{newEntry.emoji || '😐'}</span>
                </div>

                {/* New Content */}
                <div>
                  <p className="text-sm font-medium mb-1">Journal Entry:</p>
                  <div className="bg-muted p-2 rounded-md text-sm max-h-24 overflow-y-auto">
                    {newEntry.content || <em className="text-muted-foreground">No content</em>}
                  </div>
                </div>

                {/* New Habits */}
                <div>
                  <p className="text-sm font-medium mb-2">Habits:</p>
                  <div className="space-y-1">
                    {habits.map(habit => (
                      <div key={habit.id} className="flex items-center justify-between text-xs">
                        <span>{habit.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {newEntry.habitValues[habit.name] || 'Not set'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator />

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              ⚠️ This action cannot be undone. The current entry will be permanently replaced.
            </p>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel} data-testid="button-cancel-overwrite">
            Keep Current Entry
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            data-testid="button-confirm-overwrite"
          >
            Overwrite Entry
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}