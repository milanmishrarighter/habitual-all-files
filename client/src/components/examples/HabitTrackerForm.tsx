import { useState } from "react";
import HabitTrackerForm from '../HabitTrackerForm';

export default function HabitTrackerFormExample() {
  const [habitValues, setHabitValues] = useState<Record<string, string>>({
    "Exercise": "Yes",
    "Reading": "Minimal"
  });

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
    },
    {
      id: "3",
      name: "Meditation",
      possibleValues: ["Yes", "No", "Partial"],
      weeklyRequirement: "4"
    }
  ];

  return (
    <HabitTrackerForm 
      habits={habits}
      habitValues={habitValues}
      onHabitValueChange={(habitName, value) => {
        console.log(`${habitName} set to: ${value}`);
        setHabitValues(prev => ({
          ...prev,
          [habitName]: value
        }));
      }}
    />
  );
}