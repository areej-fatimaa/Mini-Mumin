import { getCookie } from "@/Functions/cookies/cookieAbstractions";
import { useState, useEffect } from "react";

const timeSlots = [
  "08:00-08:30", "08:30-09:00", "09:00-09:30", "09:30-10:00", 
  "10:00-10:30", "10:30-11:00", "11:00-11:30", "11:30-12:00"
];

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function Timetable() {
  const [tasks, setTasks] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    fetch("/api/timetable")
      .then(res => res.json())
      .then(data => {
        const taskMap: { [key: string]: string } = {};
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data.forEach((entry: any) => {
          taskMap[`${entry.date}_${entry.timeSlot}`] = entry.task;
        });
        setTasks(taskMap);
      });
  }, []);

  const handleTaskChange = (day: string, timeSlot: string, value: string) => {
    const key = `${day}_${timeSlot}`;
    setTasks({ ...tasks, [key]: value });

    const sessionToken = getCookie("sessionToken");
    fetch("/api/timetable", {
      method: "POST",
      headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${sessionToken}`
      },
      body: JSON.stringify({ date: day, timeSlot, task: value })
    });
  };

  return (
    <div className="p-4">
      <table className="w-full border-collapse border border-gray-400">
        <thead>
          <tr>
            <th className="border p-2">Day</th>
            {timeSlots.map(slot => (
              <th key={slot} className="border p-2">{slot}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.map(day => (
            <tr key={day}>
              <td className="border p-2">{day}</td>
              {timeSlots.map(slot => (
                <td key={slot} className="border p-2">
                  <input
                    type="text"
                    className="w-full p-1"
                    value={tasks[`${day}_${slot}`] || ""}
                    onChange={e => handleTaskChange(day, slot, e.target.value)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
