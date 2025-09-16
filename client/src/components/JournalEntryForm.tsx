import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import DatePicker from "./DatePicker";
import HabitTrackerForm from "./HabitTrackerForm";
import EmojiSelector from "./EmojiSelector";
import HabitWarnings from "./HabitWarnings";
import OverwriteConfirmDialog from "./OverwriteConfirmDialog";
import type { HabitDefinition, JournalEntry } from "@shared/schema";


type JournalEntryFormProps = {
  selectedDate: string;
  onDateChange: (date: string) => void;
  habits: HabitDefinition[];
  entries: JournalEntry[];
  onSubmit: (entry: { date: string; content: string; emoji?: string; habitValues: Record<string, string> }) => void;
  initialContent?: string;
  initialEmoji?: string;
  initialHabitValues?: Record<string, string>;
};

export default function JournalEntryForm({ 
  selectedDate, 
  onDateChange, 
  habits,
  entries,
  onSubmit,
  initialContent = "",
  initialEmoji = "",
  initialHabitValues = {}
}: JournalEntryFormProps) {
  const [journalContent, setJournalContent] = useState(initialContent);
  const [selectedEmoji, setSelectedEmoji] = useState(initialEmoji);
  const [habitValues, setHabitValues] = useState<Record<string, string>>(initialHabitValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOverwriteDialog, setShowOverwriteDialog] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [pendingEntry, setPendingEntry] = useState<{
    date: string;
    content: string;
    emoji?: string;
    habitValues: Record<string, string>;
  } | null>(null);
  const [capturedExistingEntry, setCapturedExistingEntry] = useState<JournalEntry | null>(null);

  // Clear validation errors when values change
  const clearValidationErrors = () => {
    if (validationErrors.length > 0) {
      setValidationErrors([]);
    }
  };

  const validateForm = (): string[] => {
    const errors: string[] = [];
    
    // Check journal content
    if (!journalContent.trim()) {
      errors.push("Journal content is required. Please write something in your journal entry.");
    }
    
    // Check emoji selection
    if (!selectedEmoji.trim()) {
      errors.push("Emoji selection is required. Please choose an emoji that represents your day.");
    }
    
    // Check habit values
    const missingHabits: string[] = [];
    for (const habit of habits) {
      const value = habitValues[habit.name];
      if (!value || value === "Not set" || value.trim() === "") {
        missingHabits.push(habit.name);
      }
    }
    
    if (missingHabits.length > 0) {
      if (missingHabits.length === 1) {
        errors.push(`Please select a value for the habit: ${missingHabits[0]}.`);
      } else {
        errors.push(`Please select values for the following habits: ${missingHabits.join(", ")}.`);
      }
    }
    
    return errors;
  };

  const isFormValid = (): boolean => {
    return validateForm().length === 0;
  };

  const handleSubmit = async () => {
    // Clear previous validation errors
    setValidationErrors([]);
    
    // Validate the form
    const errors = validateForm();
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    const newEntry = {
      date: selectedDate,
      content: journalContent,
      emoji: selectedEmoji,
      habitValues
    };

    // Check if entry already exists for this date
    const existingEntry = entries.find(e => e.date === selectedDate);
    
    if (existingEntry) {
      // Entry exists, capture existing entry and show confirmation dialog
      setCapturedExistingEntry(existingEntry);
      setPendingEntry(newEntry);
      setShowOverwriteDialog(true);
      return;
    }

    // No existing entry, proceed with submission
    await submitEntry(newEntry);
  };

  const submitEntry = async (entryData: {
    date: string;
    content: string;
    emoji?: string;
    habitValues: Record<string, string>;
  }) => {
    setIsSubmitting(true);
    try {
      await onSubmit(entryData);
      console.log("Journal entry submitted successfully");
    } catch (error) {
      console.error("Failed to submit journal entry:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmOverwrite = async () => {
    if (pendingEntry) {
      setShowOverwriteDialog(false);
      await submitEntry(pendingEntry);
      setPendingEntry(null);
      setCapturedExistingEntry(null);
    }
  };

  const handleCancelOverwrite = () => {
    setShowOverwriteDialog(false);
    setPendingEntry(null);
    setCapturedExistingEntry(null);
  };

  const handleDialogOpenChange = (open: boolean) => {
    setShowOverwriteDialog(open);
    if (!open) {
      // Clean up state when dialog is closed
      setPendingEntry(null);
      setCapturedExistingEntry(null);
    }
  };

  return (
    <div className="space-y-6">
      <DatePicker selectedDate={selectedDate} onDateChange={onDateChange} />
      
      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <Alert variant="destructive" data-testid="alert-validation-errors">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <div className="font-medium">Please fix the following issues:</div>
              <ul className="list-disc pl-5 space-y-1">
                {validationErrors.map((error, index) => (
                  <li key={index} className="text-sm">
                    {error}
                  </li>
                ))}
              </ul>
            </div>
          </AlertDescription>
        </Alert>
      )}
      
      <Card>
        <CardHeader>
          <CardTitle>Journal Entry</CardTitle>
          <p className="text-sm text-muted-foreground">
            Write about your day, thoughts, experiences, or anything on your mind.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="journal-content">What happened today?</Label>
              <Textarea
                id="journal-content"
                placeholder="Dear journal, today..."
                value={journalContent}
                onChange={(e) => {
                  setJournalContent(e.target.value);
                  clearValidationErrors();
                }}
                className="min-h-40 resize-none"
                data-testid="textarea-journal-content"
              />
            </div>
            
            <EmojiSelector
              selectedEmoji={selectedEmoji}
              onEmojiSelect={(emoji) => {
                setSelectedEmoji(emoji);
                clearValidationErrors();
              }}
            />
          </div>
        </CardContent>
      </Card>

      <HabitTrackerForm 
        habits={habits}
        entries={entries}
        habitValues={habitValues}
        onHabitChange={(habitName, value) => {
          setHabitValues(prev => ({
            ...prev,
            [habitName]: value
          }));
          clearValidationErrors();
        }}
        selectedDate={selectedDate}
      />

      <HabitWarnings habits={habits} entries={entries} />

      <Button 
        onClick={handleSubmit}
        disabled={isSubmitting || !isFormValid()}
        size="lg"
        className="w-full"
        data-testid="button-submit-entry"
      >
        {isSubmitting ? "Saving..." : !isFormValid() ? "Complete Required Fields" : "Save Entry"}
      </Button>

      {/* Overwrite Confirmation Dialog */}
      {pendingEntry && capturedExistingEntry && (
        <OverwriteConfirmDialog
          open={showOverwriteDialog}
          onOpenChange={handleDialogOpenChange}
          existingEntry={capturedExistingEntry}
          newEntry={pendingEntry}
          habits={habits}
          onConfirm={handleConfirmOverwrite}
          onCancel={handleCancelOverwrite}
        />
      )}
    </div>
  );
}