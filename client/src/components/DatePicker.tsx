import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

type DatePickerProps = {
  selectedDate: string;
  onDateChange: (date: string) => void;
};

export default function DatePicker({ selectedDate, onDateChange }: DatePickerProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric', 
      month: 'long',
      day: 'numeric'
    });
  };

  const changeDate = (days: number) => {
    const currentDate = new Date(selectedDate);
    currentDate.setDate(currentDate.getDate() + days);
    onDateChange(currentDate.toISOString().split('T')[0]);
  };

  const goToToday = () => {
    onDateChange(new Date().toISOString().split('T')[0]);
  };

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => changeDate(-1)}
            data-testid="button-previous-day"
          >
            ← Previous
          </Button>
          <Button
            variant="outline" 
            size="sm"
            onClick={() => changeDate(1)}
            data-testid="button-next-day"
          >
            Next →
          </Button>
        </div>

        <div className="text-center flex-1">
          <p className="text-sm text-muted-foreground">Selected Date</p>
          <p className="font-semibold" data-testid="text-selected-date">
            {formatDate(selectedDate)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={goToToday}
            data-testid="button-today"
          >
            Today
          </Button>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            data-testid="input-date"
            className="w-auto"
          />
        </div>
      </div>
    </Card>
  );
}