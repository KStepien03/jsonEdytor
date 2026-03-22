import React from "react";
import { CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { useThemeStore } from "../../store/themeStore";
import { useEditorStore } from "../../store/editorStore";

interface EditorSidebarProps {
  stats: {
    lines: number;
    chars: number;
    keys: number;
  };
  parseError: string | null;
}

export const EditorSidebar: React.FC<EditorSidebarProps> = ({
  stats,
  parseError,
}) => {
  const { isDark } = useThemeStore();
  const { validationErrors } = useEditorStore();

  return (
    <aside
      className={`w-80 border-l flex flex-col overflow-hidden ${
        isDark ? "bg-dark-900 border-dark-800" : "bg-gray-50 border-gray-200"
      }`}
    >
      <div
        className={`p-4 border-b ${
          isDark ? "border-dark-800" : "border-gray-200"
        }`}
      >
        <h3
          className={`text-xs font-semibold uppercase tracking-wider mb-3 ${
            isDark ? "text-dark-400" : "text-gray-500"
          }`}
        >
          Statistics
        </h3>
        <div className={`grid gap-3 grid-cols-3`}>
          <div
            className={`rounded-lg p-3 text-center ${
              isDark ? "bg-dark-800" : "bg-white border border-gray-200"
            }`}
          >
            <div
              className={`text-xl font-bold ${
                isDark ? "text-dark-100" : "text-gray-900"
              }`}
            >
              {stats.lines}
            </div>
            <div
              className={`text-xs ${
                isDark ? "text-dark-500" : "text-gray-500"
              }`}
            >
              Lines
            </div>
          </div>
          <div
            className={`rounded-lg p-3 text-center ${
              isDark ? "bg-dark-800" : "bg-white border border-gray-200"
            }`}
          >
            <div
              className={`text-xl font-bold ${
                isDark ? "text-dark-100" : "text-gray-900"
              }`}
            >
              {stats.chars}
            </div>
            <div
              className={`text-xs ${
                isDark ? "text-dark-500" : "text-gray-500"
              }`}
            >
              Chars
            </div>
          </div>
          <div
            className={`rounded-lg p-3 text-center ${
              isDark ? "bg-dark-800" : "bg-white border border-gray-200"
            }`}
          >
            <div
              className={`text-xl font-bold ${
                isDark ? "text-dark-100" : "text-gray-900"
              }`}
            >
              {stats.keys}
            </div>
            <div
              className={`text-xs ${
                isDark ? "text-dark-500" : "text-gray-500"
              }`}
            >
              Keys
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4">
        <h3
          className={`text-xs font-semibold uppercase tracking-wider mb-3 ${
            isDark ? "text-dark-400" : "text-gray-500"
          }`}
        >
          Validation
        </h3>

        {parseError ? (
          <div
            className={`p-3 rounded-lg text-sm border ${
              isDark
                ? "bg-red-900/20 border-red-900/50 text-red-200"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            <div className="flex items-start gap-2">
              <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span className="font-mono break-all">{parseError}</span>
            </div>
          </div>
        ) : validationErrors.length > 0 ? (
          <div className="space-y-2">
            {validationErrors.map((error, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg text-sm border ${
                  error.type === "error"
                    ? isDark
                      ? "bg-red-900/20 border-red-900/50 text-red-200"
                      : "bg-red-50 border-red-200 text-red-700"
                    : isDark
                      ? "bg-yellow-900/20 border-yellow-900/50 text-yellow-200"
                      : "bg-yellow-50 border-yellow-200 text-yellow-700"
                }`}
              >
                <div className="flex items-start gap-2">
                  {error.type === "error" ? (
                    <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  )}
                  <div>
                    {error.path && (
                      <div className="font-mono text-xs opacity-75 mb-1">
                        {error.path}
                      </div>
                    )}
                    <div>{error.message}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`flex flex-col items-center justify-center h-32 text-center ${
              isDark ? "text-dark-500" : "text-gray-500"
            }`}
          >
            <CheckCircle className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-sm">No validation errors found</p>
          </div>
        )}
      </div>
    </aside>
  );
};
