import ChartsView from '../ChartsView';

export default function ChartsViewExample() {
  // Mock data - todo: remove mock functionality
  const entries = [
    {
      id: "1",
      date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0], // Yesterday
      content: "Had a great day today! Went for a morning run and felt energized throughout the day. Read a fascinating chapter about productivity habits.",
      habitValues: {
        "Exercise": "Yes",
        "Reading": "Yes",
        "Meditation": "No"
      }
    },
    {
      id: "2",
      date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0], // 2 days ago
      content: "Feeling a bit overwhelmed with work tasks. Managed to squeeze in some reading during lunch break but skipped my usual workout.",
      habitValues: {
        "Exercise": "No",
        "Reading": "Minimal",
        "Meditation": "Yes"
      }
    },
    {
      id: "3",
      date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0], // 3 days ago
      content: "Productive weekend! Spent time organizing my workspace and planning for the upcoming week.",
      habitValues: {
        "Exercise": "Minimal",
        "Reading": "Yes", 
        "Meditation": "Yes"
      }
    },
    {
      id: "4",
      date: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0], // 4 days ago
      content: "Another good day focused on building healthy routines.",
      habitValues: {
        "Exercise": "Yes",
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
    <ChartsView 
      entries={entries}
      habits={habits}
    />
  );
}