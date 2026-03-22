import React from "react";
import {
  Save,
  Download,
  Upload,
  Copy,
  Trash2,
  CheckCircle,
  XCircle,
  Wand2,
  Braces,
  Wifi,
  WifiOff,
  FileCode,
  Database,
  Dices,
  ListTree,
} from "lucide-react";
import { useThemeStore } from "../../store/themeStore";

interface EditorHeaderProps {
  documentName: string;
  onDocumentNameChange: (name: string) => void;
  isConnected: boolean;
  selectedSchemaId: string;
  onSchemaChange: (id: string) => void;
  availableSchemas: any[];
  isValid: boolean;
  onFormat: () => void;
  onMinify: () => void;
  onGenerateSchema: () => void;
  onGenerateMockData: () => void;
  onConvert: () => void;
  showVisualizer: boolean;
  onToggleVisualizer: () => void;
  onImport: () => void;
  onExport: () => void;
  onCopy: () => void;
  onDelete?: () => void;
  onSave: () => void;
  isSaving: boolean;
  hasId: boolean;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({
  documentName,
  onDocumentNameChange,
  isConnected,
  selectedSchemaId,
  onSchemaChange,
  availableSchemas,
  isValid,
  onFormat,
  onMinify,
  onGenerateSchema,
  onGenerateMockData,
  onConvert,
  showVisualizer,
  onToggleVisualizer,
  onImport,
  onExport,
  onCopy,
  onDelete,
  onSave,
  isSaving,
  hasId,
}) => {
  const { isDark } = useThemeStore();

  return (
    <header
      className={`flex-none border-b p-4 ${
        isDark ? "bg-dark-900 border-dark-800" : "bg-white border-gray-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Connection Status */}
          <div
            className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide transition-colors ${
              isConnected
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            }`}
          >
            {isConnected ? (
              <Wifi className="w-3 h-3" />
            ) : (
              <WifiOff className="w-3 h-3" />
            )}
            <span className="hidden sm:inline">
              {isConnected ? "Online" : "Offline"}
            </span>
          </div>

          <div
            className={`w-px h-6 ${isDark ? "bg-dark-700" : "bg-gray-300"}`}
          />

          <input
            type="text"
            value={documentName}
            onChange={(e) => onDocumentNameChange(e.target.value)}
            className={`bg-transparent border-none text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-accent-500 rounded px-2 py-1 ${
              isDark ? "text-dark-100" : "text-gray-900"
            }`}
            placeholder="Document name"
          />

          {/* Schema Selector */}
          <div
            className={`ml-2 px-2 py-1 rounded-lg border flex items-center gap-2 ${
              isDark
                ? "border-dark-700 bg-dark-800"
                : "border-gray-200 bg-gray-50"
            }`}
          >
            <span
              className={`text-xs uppercase font-semibold ${isDark ? "text-dark-400" : "text-gray-500"}`}
            >
              Schema:
            </span>
            <select
              className={`bg-transparent border-none text-sm focus:ring-0 cursor-pointer w-24 sm:w-auto ${
                isDark ? "text-dark-100" : "text-gray-900"
              }`}
              value={selectedSchemaId}
              onChange={(e) => onSchemaChange(e.target.value)}
            >
              <option value="">None</option>
              {availableSchemas &&
                availableSchemas.map((schema: any) => (
                  <option key={schema.id} value={schema.id}>
                    {schema.name}
                  </option>
                ))}
              {(!availableSchemas || availableSchemas.length === 0) && (
                <option disabled>No schemas found</option>
              )}
            </select>
          </div>

          {/* Status Badge */}
          <div
            className={`hidden md:flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
              isValid
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            }`}
          >
            {isValid ? (
              <>
                <CheckCircle className="w-3 h-3 mr-1" />
                Valid
              </>
            ) : (
              <>
                <XCircle className="w-3 h-3 mr-1" />
                Invalid
              </>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onFormat}
            className={`p-2 rounded-lg transition-colors ${
              isDark
                ? "hover:bg-dark-800 text-dark-400 hover:text-dark-100"
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-900"
            }`}
            title="Format JSON"
          >
            <Wand2 className="w-4 h-4" />
          </button>
          <button
            onClick={onMinify}
            className={`p-2 rounded-lg transition-colors ${
              isDark
                ? "hover:bg-dark-800 text-dark-400 hover:text-dark-100"
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-900"
            }`}
            title="Minify JSON"
          >
            <Braces className="w-4 h-4" />
          </button>
          <button
            onClick={onGenerateSchema}
            className={`p-2 rounded-lg transition-colors ${
              isDark
                ? "hover:bg-dark-800 text-dark-400 hover:text-dark-100"
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-900"
            }`}
            title="Generate Schema (Copy)"
          >
            <FileCode className="w-4 h-4" />
          </button>
          <button
            onClick={onGenerateMockData}
            className={`p-2 rounded-lg transition-colors ${
              isDark
                ? "hover:bg-dark-800 text-dark-400 hover:text-dark-100"
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-900"
            }`}
            title="Generate Mock Data (overwrites content)"
          >
            <Dices className="w-4 h-4" />
          </button>
          <button
            onClick={onConvert}
            className={`p-2 rounded-lg transition-colors ${
              isDark
                ? "hover:bg-dark-800 text-dark-400 hover:text-dark-100"
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-900"
            }`}
            title="Convert to Code/SQL"
          >
            <Database className="w-4 h-4" />
          </button>
          <button
            onClick={onToggleVisualizer}
            className={`p-2 rounded-lg transition-colors ${
              isDark
                ? "hover:bg-dark-800 text-dark-400 hover:text-dark-100"
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-900"
            } ${showVisualizer ? (isDark ? "bg-dark-800 text-accent-500" : "bg-gray-100 text-accent-600") : ""}`}
            title="Toggle Tree View"
          >
            <ListTree className="w-4 h-4" />
          </button>
          <div
            className={`w-px h-6 ${isDark ? "bg-dark-700" : "bg-gray-300"}`}
          />
          <button
            onClick={onImport}
            className={`p-2 rounded-lg transition-colors ${
              isDark
                ? "hover:bg-dark-800 text-dark-400 hover:text-dark-100"
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-900"
            }`}
            title="Import JSON"
          >
            <Upload className="w-4 h-4" />
          </button>
          <button
            onClick={onExport}
            className={`p-2 rounded-lg transition-colors ${
              isDark
                ? "hover:bg-dark-800 text-dark-400 hover:text-dark-100"
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-900"
            }`}
            title="Export"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={onCopy}
            className={`p-2 rounded-lg transition-colors ${
              isDark
                ? "hover:bg-dark-800 text-dark-400 hover:text-dark-100"
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-900"
            }`}
            title="Copy"
          >
            <Copy className="w-4 h-4" />
          </button>
          {hasId && onDelete && (
            <button
              onClick={onDelete}
              className={`p-2 rounded-lg transition-colors text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20`}
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <div
            className={`w-px h-6 ${isDark ? "bg-dark-700" : "bg-gray-300"}`}
          />
          <button
            onClick={onSave}
            className="flex items-center gap-2 px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg font-medium transition-colors"
            disabled={isSaving}
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </header>
  );
};
