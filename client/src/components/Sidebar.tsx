import { NavLink } from "react-router-dom";
import { FileJson, FolderOpen, Github, Moon, Sun } from "lucide-react";
import { useThemeStore } from "../store/themeStore";

const navItems = [
  { to: "/documents", icon: FolderOpen, label: "Documents" },
  { to: "/editor", icon: FileJson, label: "Editor" },
  { to: "/schemas", icon: FileJson, label: "Schemas" },
];

export default function Sidebar() {
  const { isDark, toggleTheme } = useThemeStore();

  return (
    <aside
      className={`w-64 border-r flex flex-col transition-colors duration-300 ${
        isDark ? "bg-dark-950 border-dark-800" : "bg-gray-100 border-gray-200"
      }`}
    >
      {/* Logo */}
      <div
        className={`p-6 border-b ${isDark ? "border-dark-800" : "border-gray-200"}`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-accent-400 to-accent-600 rounded-xl flex items-center justify-center shadow-lg shadow-accent-500/25">
            <span className="text-white font-bold font-mono text-lg">
              {"{}"}
            </span>
          </div>
          <div>
            <h1
              className={`text-lg font-bold ${isDark ? "text-dark-50" : "text-gray-900"}`}
            >
              DataEditor
            </h1>
            <p
              className={`text-xs ${isDark ? "text-dark-500" : "text-gray-500"}`}
            >
              Pro Edition
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                isActive
                  ? "bg-accent-500/10 text-accent-400 border border-accent-500/20"
                  : isDark
                    ? "text-dark-400 hover:text-dark-100 hover:bg-dark-800"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span className="font-medium">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      <div
        className={`p-4 border-t space-y-2 ${isDark ? "border-dark-800" : "border-gray-200"}`}
      >
        <button
          onClick={toggleTheme}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
            isDark
              ? "text-dark-400 hover:text-dark-100 hover:bg-dark-800"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
          }`}
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          <span className="font-medium">
            {isDark ? "Light Mode" : "Dark Mode"}
          </span>
        </button>

        <a
          href="https://github.com/KStepien03"
          target="_blank"
          rel="noopener noreferrer"
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
            isDark
              ? "text-dark-400 hover:text-dark-100 hover:bg-dark-800"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
          }`}
        >
          <Github className="w-5 h-5" />
          <span className="font-medium">GitHub</span>
        </a>
      </div>
    </aside>
  );
}
