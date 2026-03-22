import { useState, useEffect } from "react";
import { useEditorStore } from "../store/editorStore";
import Editor from "@monaco-editor/react";
import { Plus, Trash, Search, Code, Save, Edit2, X } from "lucide-react";
import toast from "react-hot-toast";
import { useThemeStore } from "../store/themeStore";

interface SchemaData {
  id?: string;
  name: string;
  description?: string;
  schema: string; // Stored as string for editor
}

const DEFAULT_SCHEMA = '{\n  "type": "object",\n  "properties": {}\n}';

export default function Schemas() {
  const {
    availableSchemas,
    fetchSchemas,
    deleteSchema,
    createSchema,
    updateSchema,
  } = useEditorStore();
  const { isDark } = useThemeStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<SchemaData | null>(null);

  useEffect(() => {
    fetchSchemas();
  }, []);

  const handleCreateNew = () => {
    setFormData({
      name: "New Schema",
      description: "",
      schema: DEFAULT_SCHEMA,
    });
  };

  const handleSelectSchema = (schema: any) => {
    setFormData({
      id: schema.id,
      name: schema.name,
      description: schema.description || "",
      schema: JSON.stringify(schema.schema, null, 2),
    });
  };

  const handleSave = async () => {
    if (!formData) return;

    try {
      const parsed = JSON.parse(formData.schema);
      if (formData.id) {
        await updateSchema(
          formData.id,
          formData.name,
          parsed,
          formData.description,
        );
      } else {
        await createSchema(formData.name, parsed, formData.description);
        setFormData(null); // Close form on create success
      }
    } catch (e) {
      toast.error("Invalid JSON Schema syntax");
    }
  };

  const filteredSchemas =
    availableSchemas?.filter((s: any) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()),
    ) || [];

  return (
    <div
      className={`h-full flex flex-col ${isDark ? "bg-dark-900 text-dark-50" : "bg-white text-gray-900"}`}
    >
      <div
        className={`p-6 border-b flex justify-between items-center ${
          isDark
            ? "bg-dark-900/50 border-dark-800"
            : "bg-gray-50/50 border-gray-200"
        }`}
      >
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Code className="w-6 h-6 text-accent-500" />
            Schema Management
          </h1>
          <p className="text-sm opacity-70">
            Define validation rules for your documents
          </p>
        </div>
        <button
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-4 py-2 bg-accent-600 text-white rounded-lg hover:bg-accent-700 transition shadow-lg shadow-accent-500/20"
        >
          <Plus className="w-4 h-4" /> New Schema
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar List */}
        <div
          className={`w-1/3 min-w-[300px] border-r flex flex-col ${
            isDark
              ? "border-dark-800 bg-dark-900/30"
              : "border-gray-200 bg-gray-50/30"
          }`}
        >
          <div
            className={`p-4 border-b ${isDark ? "border-dark-800" : "border-gray-200"}`}
          >
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 opacity-50" />
              <input
                type="text"
                placeholder="Search schemas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-9 pr-4 py-2 rounded-lg border outline-none focus:ring-2 focus:ring-accent-500 transition-all ${
                  isDark
                    ? "bg-dark-800 border-dark-700 focus:border-transparent"
                    : "bg-white border-gray-300 focus:border-transparent"
                }`}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredSchemas.map((schema: any) => (
              <div
                key={schema.id}
                onClick={() => handleSelectSchema(schema)}
                className={`cursor-pointer group p-3 rounded-lg border transition-all hover:shadow-md flex justify-between items-start ${
                  formData?.id === schema.id
                    ? isDark
                      ? "bg-accent-900/20 border-accent-500/50"
                      : "bg-accent-50 border-accent-200"
                    : isDark
                      ? "bg-dark-800/50 border-dark-700 hover:border-dark-600"
                      : "bg-white border-gray-200 hover:border-gray-300"
                }`}
              >
                <div>
                  <h3
                    className={`font-semibold ${
                      formData?.id === schema.id ? "text-accent-500" : ""
                    }`}
                  >
                    {schema.name}
                  </h3>
                  <p className="text-xs opacity-50 mt-1 line-clamp-1">
                    {schema.description || "No description"}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm("Delete this schema?")) deleteSchema(schema.id);
                    if (formData?.id === schema.id) setFormData(null);
                  }}
                  className="p-1.5 opacity-0 group-hover:opacity-100 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-all"
                  title="Delete schema"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            ))}

            {filteredSchemas.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center opacity-50 space-y-2">
                <Search className="w-8 h-8" />
                <p>No schemas found</p>
              </div>
            )}
          </div>
        </div>

        {/* Editor Area */}
        {formData ? (
          <div
            className={`flex-1 flex flex-col h-full ${isDark ? "bg-dark-950" : "bg-white"}`}
          >
            {/* Toolbar */}
            <div
              className={`flex items-center justify-between p-4 border-b ${isDark ? "border-dark-800" : "border-gray-200"}`}
            >
              <div className="flex items-center gap-2">
                {formData.id ? (
                  <Edit2 className="w-4 h-4 text-accent-500" />
                ) : (
                  <Plus className="w-4 h-4 text-green-500" />
                )}
                <span className="font-semibold text-sm uppercase tracking-wider opacity-70">
                  {formData.id ? "Editing Schema" : "Creating Schema"}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setFormData(null)}
                  className={`px-3 py-1.5 text-sm font-medium opacity-60 hover:opacity-100 rounded-lg transition-colors ${
                    isDark ? "hover:bg-dark-800" : "hover:bg-gray-100"
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!formData.name}
                  className="flex items-center gap-2 px-4 py-1.5 bg-accent-600 text-white text-sm font-medium rounded-lg hover:bg-accent-700 disabled:opacity-50 transition-colors shadow-lg shadow-accent-500/20"
                >
                  <Save className="w-4 h-4" />
                  {formData.id ? "Update Changes" : "Save Schema"}
                </button>
              </div>
            </div>

            {/* Form Fields */}
            <div
              className={`p-6 space-y-4 border-b ${
                isDark
                  ? "border-dark-800 bg-dark-900/10"
                  : "border-gray-200 bg-gray-50/30"
              }`}
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase opacity-50 mb-1.5">
                    Schema Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className={`w-full px-3 py-2 rounded-lg border text-sm font-medium outline-none focus:ring-2 focus:ring-accent-500 transition-all ${
                      isDark
                        ? "bg-dark-800 border-dark-700"
                        : "bg-white border-gray-300"
                    }`}
                    placeholder="e.g., User Profile"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase opacity-50 mb-1.5">
                    Description (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.description || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className={`w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-accent-500 transition-all ${
                      isDark
                        ? "bg-dark-800 border-dark-700"
                        : "bg-white border-gray-300"
                    }`}
                    placeholder="Brief description of this schema's purpose"
                  />
                </div>
              </div>
            </div>

            {/* Monaco Editor */}
            <div className="flex-1 relative">
              <Editor
                height="100%"
                language="json"
                value={formData.schema}
                onChange={(val) =>
                  setFormData({ ...formData, schema: val || "" })
                }
                theme={isDark ? "vs-dark" : "light"}
                loading={
                  <div className="flex items-center justify-center h-full opacity-50 text-sm">
                    Loading Editor...
                  </div>
                }
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  scrollBeyondLastLine: false,
                  padding: { top: 16, bottom: 16 },
                }}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center opacity-30 gap-6 select-none p-8">
            <div
              className={`w-24 h-24 rounded-full flex items-center justify-center ${
                isDark ? "bg-dark-800" : "bg-gray-200"
              }`}
            >
              <Code
                className={`w-10 h-10 ${isDark ? "text-dark-400" : "text-gray-400"}`}
              />
            </div>
            <div className="text-center max-w-sm">
              <h3 className="text-lg font-semibold mb-2">No Schema Selected</h3>
              <p className="text-sm opacity-70">
                Select an existing schema from the list to edit, or create a new
                one to define validation rules.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
