import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type JournalEntry = {
  id: string;
  date: string;
  content: string;
  habitValues: Record<string, string>;
};

type HabitDefinition = {
  id: string;
  name: string;
  possibleValues: string[];
  weeklyRequirement: string;
};

type ChartsViewProps = {
  entries: JournalEntry[];
  habits: HabitDefinition[];
};

export default function ChartsView({ entries, habits }: ChartsViewProps) {
  const getHabitStats = () => {
    return habits.map(habit => {
      const relevantEntries = entries.filter(entry => 
        entry.habitValues[habit.name]
      );
      
      const valueStats = habit.possibleValues.map(value => ({
        value,
        count: relevantEntries.filter(entry => 
          entry.habitValues[habit.name] === value
        ).length
      }));

      const totalEntries = relevantEntries.length;
      const completedEntries = relevantEntries.filter(entry => {
        const value = entry.habitValues[habit.name];
        return value && (value.toLowerCase().includes('yes') || value.toLowerCase().includes('completed'));
      }).length;

      return {
        habitName: habit.name,
        completionRate: totalEntries > 0 ? (completedEntries / totalEntries) * 100 : 0,
        totalTracked: totalEntries,
        valueStats
      };
    });
  };

  const getJournalStats = () => {
    const totalEntries = entries.length;
    const averageLength = totalEntries > 0 
      ? Math.round(entries.reduce((sum, entry) => sum + entry.content.length, 0) / totalEntries)
      : 0;
    
    const last30Days = entries.filter(entry => {
      const entryDate = new Date(entry.date);
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      return entryDate >= thirtyDaysAgo;
    });

    return {
      totalEntries,
      averageLength,
      entriesLast30Days: last30Days.length,
      consistency: totalEntries > 0 ? (last30Days.length / 30) * 100 : 0
    };
  };

  const getWeeklyTrends = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const entry = entries.find(e => e.date === date);
      const completedHabits = entry ? 
        habits.filter(habit => {
          const value = entry.habitValues[habit.name];
          return value && (value.toLowerCase().includes('yes') || value.toLowerCase().includes('completed'));
        }).length : 0;

      return {
        date: new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }),
        hasEntry: !!entry,
        completedHabits,
        totalHabits: habits.length
      };
    });
  };

  const habitStats = getHabitStats();
  const journalStats = getJournalStats();
  const weeklyTrends = getWeeklyTrends();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>📊 Analytics Dashboard</CardTitle>
          <p className="text-sm text-muted-foreground">
            Visual overview of your journaling and habit tracking progress.
          </p>
        </CardHeader>
      </Card>

      {/* Journal Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>📝 Journal Statistics</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center space-y-1">
            <p className="text-2xl font-bold text-primary">{journalStats.totalEntries}</p>
            <p className="text-sm text-muted-foreground">Total Entries</p>
          </div>
          <div className="text-center space-y-1">
            <p className="text-2xl font-bold text-primary">{journalStats.averageLength}</p>
            <p className="text-sm text-muted-foreground">Avg. Length</p>
          </div>
          <div className="text-center space-y-1">
            <p className="text-2xl font-bold text-primary">{journalStats.entriesLast30Days}</p>
            <p className="text-sm text-muted-foreground">Last 30 Days</p>
          </div>
          <div className="text-center space-y-1">
            <p className="text-2xl font-bold text-primary">{journalStats.consistency.toFixed(0)}%</p>
            <p className="text-sm text-muted-foreground">Consistency</p>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Trends */}
      <Card>
        <CardHeader>
          <CardTitle>📈 Last 7 Days</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {weeklyTrends.map((day, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-md">
                <span className="font-medium">{day.date}</span>
                <div className="flex items-center gap-3">
                  <Badge variant={day.hasEntry ? "default" : "secondary"}>
                    {day.hasEntry ? "✓ Entry" : "No Entry"}
                  </Badge>
                  <span className="text-sm">
                    {day.completedHabits}/{day.totalHabits} habits
                  </span>
                  <div className="w-16 bg-secondary rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ 
                        width: `${day.totalHabits > 0 ? (day.completedHabits / day.totalHabits) * 100 : 0}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Habit Performance */}
      {habits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>🎯 Habit Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {habitStats.map((stat, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">{stat.habitName}</h4>
                  <Badge variant={stat.completionRate >= 70 ? "default" : "secondary"}>
                    {stat.completionRate.toFixed(0)}% Success Rate
                  </Badge>
                </div>
                
                <div className="w-full bg-secondary rounded-full h-3">
                  <div 
                    className="bg-primary h-3 rounded-full transition-all"
                    style={{ width: `${stat.completionRate}%` }}
                  />
                </div>
                
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Tracked: {stat.totalTracked} days</span>
                  <span>{stat.completionRate.toFixed(0)}% completion</span>
                </div>

                <div className="flex flex-wrap gap-2 mt-2">
                  {stat.valueStats.map(valueStat => (
                    <Badge key={valueStat.value} variant="outline">
                      {valueStat.value}: {valueStat.count}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {habits.length === 0 && entries.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">
              No data to display yet. Start by creating journal entries and adding habits to track!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}