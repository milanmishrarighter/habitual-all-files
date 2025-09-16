import { useState } from "react";
import SettingsView from '../SettingsView';

export default function SettingsViewExample() {
  // Mock habits - todo: remove mock functionality
  const [habits, setHabits] = useState([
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
  ]);

  return (
    <SettingsView 
      habits={habits}
      onAddHabit={(newHabit) => {
        const habitWithId = {
          ...newHabit,
          id: Date.now().toString()
        };
        setHabits(prev => [...prev, habitWithId]);
        console.log("Added habit:", habitWithId);
      }}
      onUpdateHabit={(updatedHabit) => {
        setHabits(prev => 
          prev.map(h => h.id === updatedHabit.id ? updatedHabit : h)
        );
        console.log("Updated habit:", updatedHabit);
      }}
      onDeleteHabit={(habitId) => {
        setHabits(prev => prev.filter(h => h.id !== habitId));
        console.log("Deleted habit:", habitId);
      }}
    />
  );
}