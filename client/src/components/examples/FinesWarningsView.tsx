import FinesWarningsView from '../FinesWarningsView';

export default function FinesWarningsViewExample() {
  // Mock data - todo: remove mock functionality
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
      possibleValues: ["Yes", "No", "Minimal"],
      weeklyRequirement: "7"
    },
    {
      id: "3",
      name: "Meditation",
      possibleValues: ["Yes", "No", "Partial"],
      weeklyRequirement: "4"
    }
  ];

  const entries = [
    {
      id: "1",
      date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0], // Yesterday
      content: "Good day",
      habitValues: {
        "Exercise": "Yes",
        "Reading": "Yes",
        "Meditation": "No"
      }
    },
    {
      id: "2",
      date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0], // 2 days ago
      content: "Okay day",
      habitValues: {
        "Exercise": "No",
        "Reading": "Yes",
        "Meditation": "Yes"
      }
    },
    {
      id: "3",
      date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0], // 3 days ago
      content: "Busy day",
      habitValues: {
        "Exercise": "Yes",
        "Reading": "No",
        "Meditation": "No"
      }
    }
  ];

  return (
    <FinesWarningsView 
      habits={habits}
      entries={entries}
    />
  );
}