"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { getCookie } from "@/Functions/cookies/cookieAbstractions";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const timeSlots = Array.from({ length: 24 }, (_, i) => `${i}:00 - ${i}:30`);

export default function TimeTablePage() {
  const [tasks, setTasks] = useState<{ [key: string]: { task: string; completed: boolean } }>({});
  const [authToken, setAuthToken] = useState<string | null>(null);

  useEffect(() => {
    const token = getCookie("sessionToken"); // Fetch stored token
    const uid = getCookie("token");
    if (!token || !uid) return;

    setAuthToken(token);
    axios.get(`/api/timetable?uid=${uid}`, { headers: { Authorization: `Bearer ${token}` } }).then((res) => {
      if (res.data.success) {
        setTasks(res.data.data);
      }
    });
  }, []);

  const handleTaskChange = (day: string, time: string, value: string) => {
    const key = `${day}-${time}`;
    setTasks((prev) => ({
      ...prev,
      [key]: { task: value, completed: prev[key]?.completed || false }
    }));
  };

  const toggleComplete = (day: string, time: string) => {
    const key = `${day}-${time}`;
    setTasks((prev) => ({
      ...prev,
      [key]: { ...prev[key], completed: !prev[key].completed }
    }));
  };

  const deleteTask = (day: string, time: string) => {
    const key = `${day}-${time}`;
    setTasks((prev) => {
      const updatedTasks = { ...prev };
      delete updatedTasks[key];
      return updatedTasks;
    });
  };

  const saveTimetable = async () => {
    if (!authToken) {
      alert("You need to log in first.");
      return;
    }

    try {
      console.log("Sending request to save timetable:", { tasks });

      const response = await axios.post("/api/timetable", { tasks, uid: getCookie("token") }, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      console.log("Server Response:", response.data);
      alert("Timetable saved!");
    } catch (error) {
      console.error("Error saving timetable:", error);
      alert("Failed to save timetable");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-center mb-4">Timetable</h1>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300">
          <thead>
            <tr>
              <th className="border p-2">Time Slot</th>
              {days.map((day) => (
                <th key={day} className="border p-2">{day}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map((time) => (
              <tr key={time}>
                <td className="border p-2 text-center">{time}</td>
                {days.map((day) => {
                  const key = `${day}-${time}`;
                  const taskData = tasks[key] || { task: "", completed: false };

                  return (
                    <td key={key} className="border p-2">
                      <input
                        type="text"
                        value={taskData.task}
                        onChange={(e) => handleTaskChange(day, time, e.target.value)}
                        className={`w-full p-1 border rounded ${taskData.completed ? "bg-green-100" : ""}`}
                      />
                      <button onClick={() => toggleComplete(day, time)} className="ml-2 text-blue-600">
                        {taskData.completed ? "Undo" : "Complete"}
                      </button>
                      <button onClick={() => deleteTask(day, time)} className="ml-2 text-red-600">
                        Delete
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 text-center">
        <button onClick={saveTimetable} className="bg-blue-500 text-white px-4 py-2 rounded">
          Save Timetable
        </button>
      </div>
    </div>
  );
}
