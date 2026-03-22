import { X, Copy, Check } from "lucide-react";
import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import { useThemeStore } from "../store/themeStore";

interface ConvertModalProps {
  isOpen: boolean;
  onClose: () => void;
  sqlCode: string;
  schemaCode?: string;
}

export default function ConvertModal({
  isOpen,
  onClose,
  sqlCode,
  schemaCode,
}: ConvertModalProps) {
  const { isDark } = useThemeStore();
  const [activeTab, setActiveTab] = useState<"sql" | "schema">("sql");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && schemaCode && !sqlCode) {
      setActiveTab("schema");
    }
  }, [isOpen, schemaCode]);

  if (!isOpen) return null;

  const getCode = () => {
    switch (activeTab) {
      case "sql":
        return sqlCode;
      case "schema":
        return schemaCode || "";
      default:
        return "";
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div
        className={`w-full max-w-4xl h-[80vh] flex flex-col rounded-xl shadow-2xl ${
          isDark ? "bg-dark-900 border border-dark-700" : "bg-white"
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-800">
          <h2 className="text-lg font-bold">Code Conversion</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-dark-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-gray-200 dark:border-dark-800">
          <button
            onClick={() => setActiveTab("sql")}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "sql"
                ? "border-accent-500 text-accent-500"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-dark-400 dark:hover:text-dark-200"
            }`}
          >
            SQL (Relational)
          </button>

          {schemaCode && (
            <button
              onClick={() => setActiveTab("schema")}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "schema"
                  ? "border-accent-500 text-accent-500"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-dark-400 dark:hover:text-dark-200"
              }`}
            >
              JSON Schema
            </button>
          )}
        </div>

        <div className="flex-1 relative">
          <Editor
            height="100%"
            language={activeTab === "sql" ? "sql" : "json"}
            value={getCode()}
            theme={isDark ? "vs-dark" : "light"}
            options={{
              readOnly: true,
              minimap: { enabled: false },
              fontSize: 13,
            }}
          />
          <button
            onClick={handleCopy}
            className="absolute top-4 right-4 p-2 bg-accent-600 text-white rounded-lg shadow-lg hover:bg-accent-700 transition flex items-center gap-2"
          >
            {copied ? (
              <Check className="w-4 h-4" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {copied ? "Copied" : "Copy Code"}
          </button>
        </div>
      </div>
    </div>
  );
}
