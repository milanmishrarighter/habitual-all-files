import { useState } from "react";
import JournalEntryForm from '../JournalEntryForm';

export default function JournalEntryFormExample() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Mock habits - todo: remove mock functionality
  const habits = [
    {
      id: "1",
      name: "Exercise", 
      possibleValues: ["Yes", "No", "Minimal"],
      weeklyRequirement: "5"
    },
    {
      id: "2", 
      name: "Reading",
      possibleValues: ["Yes", "No", "Minimal", "Bare minimum"],
      weeklyRequirement: "7"
    }
  ];

  return (
    <JournalEntryForm
      selectedDate={selectedDate}
      onDateChange={(date) => {
        console.log(`Date changed to: ${date}`);
        setSelectedDate(date);
      }}
      habits={habits}
      entries={[]}
      onSubmit={(entry) => {
        console.log("Submitting journal entry:", entry);
        // Simulate async submission
        return new Promise(resolve => setTimeout(resolve, 1000));
      }}
      initialContent=""
      initialEmoji=""
      initialHabitValues={{}}
    />
  );
}