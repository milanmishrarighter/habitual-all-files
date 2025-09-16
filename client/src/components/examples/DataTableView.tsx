import DataTableView from '../DataTableView';

export default function DataTableViewExample() {
  // Mock data - todo: remove mock functionality
  const entries = [
    {
      id: "1",
      date: "2024-01-15",
      content: "Had a great day today! Went for a morning run and felt energized throughout the day. Read a fascinating chapter about productivity habits. Looking forward to implementing some new strategies tomorrow.",
      habitValues: {
        "Exercise": "Yes",
        "Reading": "Yes", 
        "Meditation": "No"
      }
    },
    {
      id: "2", 
      date: "2024-01-14",
      content: "Feeling a bit overwhelmed with work tasks. Managed to squeeze in some reading during lunch break but skipped my usual workout. Need to better organize my schedule.",
      habitValues: {
        "Exercise": "No",
        "Reading": "Minimal",
        "Meditation": "Yes"
      }
    },
    {
      id: "3",
      date: "2024-01-13", 
      content: "Productive weekend! Spent time organizing my workspace and planning for the upcoming week. Did some light exercises and enjoyed reading by the window.",
      habitValues: {
        "Exercise": "Minimal", 
        "Reading": "Yes",
        "Meditation": "Yes"
      }
    }
  ];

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

  return (
    <DataTableView 
      entries={entries}
      habits={habits}
      onEditEntry={(entry) => {
        console.log("Edit entry:", entry);
      }}
    />
  );
}