import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import DatePicker from "./DatePicker";
import HabitTrackerForm from "./HabitTrackerForm";

type HabitDefinition = {
  id: string;
  name: string;
  possibleValues: string[];
  weeklyRequirement: string;
};

type JournalEntryFormProps = {
  selectedDate: string;
  onDateChange: (date: string) => void;
  habits: HabitDefinition[];
  onSubmit: (entry: { date: string; content: string; habitValues: Record<string, string> }) => void;
  initialContent?: string;
  initialHabitValues?: Record<string, string>;
};

export default function JournalEntryForm({ 
  selectedDate, 
  onDateChange, 
  habits, 
  onSubmit,
  initialContent = "",
  initialHabitValues = {}
}: JournalEntryFormProps) {
  const [journalContent, setJournalContent] = useState(initialContent);
  const [habitValues, setHabitValues] = useState<Record<string, string>>(initialHabitValues);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!journalContent.trim()) {
      alert("Please write something in your journal entry!");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        date: selectedDate,
        content: journalContent,
        habitValues
      });
      console.log("Journal entry submitted successfully");
    } catch (error) {
      console.error("Failed to submit journal entry:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DatePicker selectedDate={selectedDate} onDateChange={onDateChange} />
      
      <Card>
        <CardHeader>
          <CardTitle>Journal Entry</CardTitle>
          <p className="text-sm text-muted-foreground">
            Write about your day, thoughts, experiences, or anything on your mind.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="journal-content">What happened today?</Label>
            <Textarea
              id="journal-content"
              placeholder="Dear journal, today..."
              value={journalContent}
              onChange={(e) => setJournalContent(e.target.value)}
              className="min-h-40 resize-none"
              data-testid="textarea-journal-content"
            />
          </div>
        </CardContent>
      </Card>

      <HabitTrackerForm 
        habits={habits}
        habitValues={habitValues}
        onHabitValueChange={(habitName, value) => {
          setHabitValues(prev => ({
            ...prev,
            [habitName]: value
          }));
        }}
      />

      <Button 
        onClick={handleSubmit}
        disabled={isSubmitting}
        size="lg"
        className="w-full"
        data-testid="button-submit-entry"
      >
        {isSubmitting ? "Saving..." : "Save Entry"}
      </Button>
    </div>
  );
}