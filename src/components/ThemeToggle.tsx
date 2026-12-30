import { useEffect } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

const ThemeToggle = ({ className = "" }: { className?: string }) => {
  const { resolvedTheme, systemTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const next = isDark ? "light" : "dark";
  const label = isDark ? "Passer en mode clair" : "Passer en mode sombre";
  const Icon = isDark ? Sun : Moon;

  // Colour of the browser bar on mobile. index.html sets the initial value.
  useEffect(() => {
    if (resolvedTheme !== "dark" && resolvedTheme !== "light") return; // still "system" on the first render
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#0A0A0C" : "#FAFAFD");
  }, [isDark, resolvedTheme]);

  return (
    <button
      type="button"
      // Back on the system's own theme: follow the system again instead of pinning it.
      onClick={() => setTheme(next === systemTheme ? "system" : next)}
      aria-label={label}
      title={label}
      className={`focus-ring flex h-11 w-11 items-center justify-center rounded-lg text-body transition-colors hover:text-foreground ${className}`}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
};

export default ThemeToggle;
