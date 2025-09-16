import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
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
  const [pendingEntry, setPendingEntry] = useState<{
    date: string;
    content: string;
    emoji?: string;
    habitValues: Record<string, string>;
  } | null>(null);
  const [capturedExistingEntry, setCapturedExistingEntry] = useState<JournalEntry | null>(null);

  const handleSubmit = async () => {
    if (!journalContent.trim()) {
      alert("Please write something in your journal entry!");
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
      
      <HabitWarnings habits={habits} entries={entries} />
      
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
                onChange={(e) => setJournalContent(e.target.value)}
                className="min-h-40 resize-none"
                data-testid="textarea-journal-content"
              />
            </div>
            
            <EmojiSelector
              selectedEmoji={selectedEmoji}
              onEmojiSelect={setSelectedEmoji}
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
        }}
        selectedDate={selectedDate}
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