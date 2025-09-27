'use client'
import { getCookie, setCookie } from "@/Functions/cookies/cookieAbstractions";
import { useState, useEffect } from "react";

export default function ThemeToggle() {
  const themes = ["default", "dark", "sepia", "solarized-light", "solarized-dark", "high-contrast", "pastel", "blue"];
  const [currentTheme, setCurrentTheme] = useState<string>("default");
  const unlockedThemes = getCookie("themes")?.split(',');
  const availableThemes = themes.filter(theme => 
    ["default", "dark", "sepia"].includes(theme) || unlockedThemes?.includes(theme)
  );
  useEffect(() => {
    const savedTheme = getCookie("theme") ?? "default";
    setCurrentTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const applyTheme = (theme: string) => {
    // Remove any existing theme classes and custom properties
    document.documentElement.removeAttribute("class");
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.style.removeProperty("--primary");
    document.documentElement.style.removeProperty("--background");
    document.documentElement.style.removeProperty("--text");

    // Apply the new theme
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.add(theme);
  };

  const handleThemeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedTheme = event.target.value;
    setCurrentTheme(selectedTheme);
    setCookie("theme", selectedTheme);
    applyTheme(selectedTheme);
  };

  return (
    <div className="p-2 m-2">
      <label htmlFor="theme-select" className="mr-2">Select Theme:</label>
      <select
        id="theme-select"
        value={currentTheme}
        onChange={handleThemeChange}
        className="bg-primary text-contrast hover:bg-highlight transition-all duration-300 p-2"
      >
        {availableThemes.map((theme) => (
          <option key={theme} value={theme}>
            {theme}
          </option>
        ))}
      </select>
    </div>
  );
}
