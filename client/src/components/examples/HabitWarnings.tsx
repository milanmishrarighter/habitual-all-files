import HabitWarnings from '../HabitWarnings';

export default function HabitWarningsExample() {
  // Mock data - todo: remove mock functionality
  const habits = [
    {
      id: "1",
      name: "Exercise", 
      possibleValues: ["Yes", "No", "Minimal"],
      trackingRequirements: [
        { value: "Yes", period: "weekly" as const, frequency: 5 }
      ]
    },
    {
      id: "2", 
      name: "Reading",
      possibleValues: ["Yes", "No", "Minimal", "Bare minimum"],
      trackingRequirements: [
        { value: "Yes", period: "weekly" as const, frequency: 7 },
        { value: "Bare minimum", period: "monthly" as const, frequency: 4 }
      ]
    }
  ];

  const entries = [
    {
      id: "1",
      date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0], // Yesterday
      content: "Good day",
      habitValues: {
        "Exercise": "Yes",
        "Reading": "Bare minimum"
      }
    },
    {
      id: "2",
      date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0], // 2 days ago
      content: "Okay day",
      habitValues: {
        "Exercise": "No",
        "Reading": "Bare minimum"
      }
    }
  ];

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Habit Warnings</h3>
      <HabitWarnings habits={habits} entries={entries} />
    </div>
  );
}