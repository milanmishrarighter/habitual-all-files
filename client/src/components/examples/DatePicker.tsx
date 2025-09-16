import { useState } from "react";
import DatePicker from '../DatePicker';

export default function DatePickerExample() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  return (
    <DatePicker 
      selectedDate={selectedDate}
      onDateChange={(date) => {
        console.log(`Date changed to: ${date}`);
        setSelectedDate(date);
      }}
    />
  );
}