import { Button } from "@/components/ui/button";
import { ThemeProvider, useTheme } from '../ThemeProvider';

function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center gap-2">
      <Button
        variant={theme === "light" ? "default" : "outline"}
        size="sm"
        onClick={() => setTheme("light")}
        data-testid="button-theme-light"
      >
        ☀️ Light
      </Button>
      <Button
        variant={theme === "dark" ? "default" : "outline"}
        size="sm"
        onClick={() => setTheme("dark")}
        data-testid="button-theme-dark"
      >
        🌙 Dark
      </Button>
      <Button
        variant={theme === "system" ? "default" : "outline"}
        size="sm"
        onClick={() => setTheme("system")}
        data-testid="button-theme-system"
      >
        🖥️ System
      </Button>
    </div>
  );
}

export default function ThemeProviderExample() {
  return (
    <ThemeProvider>
      <div className="p-4 space-y-4">
        <h3 className="text-lg font-semibold">Theme Selection</h3>
        <ThemeToggle />
        <p className="text-sm text-muted-foreground">
          Current theme changes will be applied to the entire app.
        </p>
      </div>
    </ThemeProvider>
  );
}