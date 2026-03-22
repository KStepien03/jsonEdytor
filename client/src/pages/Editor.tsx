import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { ChevronRight, ListTree } from "lucide-react";
import toast from "react-hot-toast";
import { useEditorStore } from "../store/editorStore";
import { useThemeStore } from "../store/themeStore";
import JsonValidator from "../utils/jsonValidator";
import { jsonToSql, inferSchema } from "../utils/codeGenerator";
import { generateMockData } from "../utils/mockGenerator";
import ConvertModal from "../components/ConvertModal";
import JsonVisualizer from "../components/JsonVisualizer";
import { EditorHeader } from "../components/Editor/EditorHeader";
import { EditorSidebar } from "../components/Editor/EditorSidebar";

const defaultJson = `{
  "users": [
    { "id": 1, "name": "John Doe", "email": "john@example.com", "age": 30 },
    { "id": 2, "name": "Jane Smith", "email": "jane@example.com", "age": 25 }
  ]
}`;

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const [jsonContent, setJsonContent] = useState(defaultJson);
  const [documentName, setDocumentName] = useState("Untitled Document");
  const [isValid, setIsValid] = useState(true);
  const [parseError, setParseError] = useState<string | null>(null);
  const [stats, setStats] = useState({ lines: 0, chars: 0, keys: 0 });
  const [cursorPath, setCursorPath] = useState<string>("");
  const { isDark } = useThemeStore();

  const [showVisualizer, setShowVisualizer] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [generatedCode, setGeneratedCode] = useState({
    sql: "",
    schema: "",
  });

  const [selectedSchemaId, setSelectedSchemaId] = useState("");

  const {
    currentDocument,
    fetchDocument,
    createDocument,
    updateDocument,
    deleteDocument,
    isSaving,
    setValidationErrors,
    isConnected,
    checkConnection,
    saveDraft,
    loadDraft,
    fetchSchemas,
    availableSchemas,
  } = useEditorStore();

  useEffect(() => {
    checkConnection();
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchSchemas();
  }, []);

  useEffect(() => {
    if (id) {
      const draft = loadDraft(id);
      if (draft) {
        setJsonContent(draft);
        toast("Loaded unsaved draft from local storage", { icon: "📝" });
        validateJsonContent(draft);
      }
      fetchDocument(id);
    }
  }, [id, fetchDocument]);

  useEffect(() => {
    if (
      currentDocument &&
      !loadDraft(currentDocument ? currentDocument.id : "")
    ) {
      setDocumentName(currentDocument.name);
      setJsonContent(JSON.stringify(currentDocument.content, null, 2));
    } else if (currentDocument) {
      setDocumentName(currentDocument.name);
    }
  }, [currentDocument]);

  useEffect(() => {
    if (id && jsonContent) {
      const timeout = setTimeout(() => {
        saveDraft(id, jsonContent);
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [jsonContent, id]);

  const countKeys = (obj: any): number => {
    if (typeof obj !== "object" || obj === null) return 0;
    if (Array.isArray(obj)) {
      return obj.reduce((acc, item) => acc + countKeys(item), 0);
    }
    return (
      Object.keys(obj).length +
      Object.values(obj).reduce((acc: number, val) => acc + countKeys(val), 0)
    );
  };

  const validateJsonContent = useCallback(
    (value: string) => {
      const lines = value.split("\n").length;
      const chars = value.length;

      try {
        const parsed = JSON.parse(value);
        setIsValid(true);
        setParseError(null);

        const keys = countKeys(parsed);
        setStats({ lines, chars, keys });

        const errors = JsonValidator.validate(parsed);
        setValidationErrors(errors);

        return parsed;
      } catch (error: any) {
        setIsValid(false);
        setParseError(error.message);
        setStats({ lines, chars, keys: 0 });
        setValidationErrors([
          {
            path: "root",
            message: error.message,
            type: "error",
          },
        ]);
        return null;
      }
    },
    [setValidationErrors],
  );

  useEffect(() => {
    validateJsonContent(jsonContent);
  }, []);

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setJsonContent(value);
      validateJsonContent(value);
    }
  };

  const handleSave = async () => {
    const parsed = validateJsonContent(jsonContent);
    if (!parsed) {
      toast.error("Cannot save invalid JSON");
      return;
    }

    if (id && currentDocument) {
      await updateDocument(id, {
        name: documentName,
        content: parsed,
      });
      if (id) localStorage.removeItem(`draft_${id}`);
    } else {
      const parsed = validateJsonContent(jsonContent);
      if (!parsed) return;

      const newDoc = await createDocument(documentName, parsed);
      if (newDoc) {
        navigate(`/editor/${newDoc.id}`, { replace: true });
      }
    }
  };

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(jsonContent);
      const formatted = JSON.stringify(parsed, null, 2);
      setJsonContent(formatted);
      if (editorRef.current) {
        editorRef.current.setValue(formatted);
      }
      toast.success("JSON formatted successfully");
    } catch (error) {
      toast.error("Cannot format invalid JSON");
    }
  };

  const handleMinify = () => {
    try {
      const parsed = JSON.parse(jsonContent);
      const minified = JSON.stringify(parsed);
      setJsonContent(minified);
      if (editorRef.current) {
        editorRef.current.setValue(minified);
      }
      toast.success("JSON minified successfully");
    } catch (error) {
      toast.error("Cannot minify invalid JSON");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonContent);
      toast.success("Copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const result = event.target?.result as string;
          try {
            JSON.parse(result);
            setJsonContent(result);
            setDocumentName(file.name.replace(/\.\w+$/, ""));
            validateJsonContent(result);
            toast.success("JSON file imported successfully");
          } catch (error) {
            toast.error("Invalid JSON file");
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleExport = () => {
    const blob = new Blob([jsonContent], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${documentName.replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported as JSON");
  };

  const handleDelete = async () => {
    if (
      id &&
      window.confirm("Are you sure you want to delete this document?")
    ) {
      await deleteDocument(id);
      navigate("/documents");
    }
  };

  const handleConvert = () => {
    try {
      const parsed = JSON.parse(jsonContent);
      setGeneratedCode({
        sql: jsonToSql(parsed),
        schema: "",
      });
      setShowConvertModal(true);
    } catch (e) {
      toast.error("Invalid JSON for conversion");
    }
  };

  const handleGenerateSchema = () => {
    try {
      const parsed = JSON.parse(jsonContent);
      const schema = inferSchema(parsed);
      const schemaStr = JSON.stringify(schema, null, 2);

      setGeneratedCode({
        sql: "",
        schema: schemaStr,
      });
      setShowConvertModal(true);
      toast.success("Schema generated!");
    } catch (error) {
      toast.error("Cannot infer schema from invalid JSON");
    }
  };

  const handleGenerateMockData = () => {
    if (!selectedSchemaId) {
      toast.error("Please select a schema first");
      return;
    }
    const schema = availableSchemas.find((s) => s.id === selectedSchemaId);
    if (!schema) return;

    try {
      let schemaObj = schema.schema;
      if (typeof schemaObj === "string") {
        try {
          schemaObj = JSON.parse(schemaObj);
        } catch (e) {
          console.error("Schema string parse error:", e);
          toast.error("Schema is not valid JSON");
          return;
        }
      }

      const mockData = generateMockData(schemaObj);
      if (mockData === undefined) {
        toast.error("Generated data is undefined");
        return;
      }

      const json = JSON.stringify(mockData, null, 2);
      setJsonContent(json);
      if (editorRef.current) {
        editorRef.current.setValue(json);
      }
      toast.success("Generated mock data from schema");
    } catch (e) {
      console.error("Mock generation error:", e);
      toast.error("Failed to generate mock data");
    }
  };

  const handleSchemaChange = (id: string) => {
    setSelectedSchemaId(id);

    if (id) {
      const schema = availableSchemas.find((s) => s.id === id);
      if (schema) {
        const monaco = monacoRef.current;
        if (monaco) {
          let schemaObj = schema.schema;
          try {
            if (typeof schemaObj === "string")
              schemaObj = JSON.parse(schemaObj);
          } catch (e) {
            console.error(e);
          }

          monaco.languages.json.jsonDefaults.setDiagnosticsOptions({
            validate: true,
            schemas: [
              {
                uri: "http://myserver/active-schema.json",
                fileMatch: ["*"],
                schema: schemaObj,
              },
            ],
          });
          toast.success(`Applied schema: ${schema.name}`);
        }
      }
    } else {
      const monaco = monacoRef.current;
      if (monaco) {
        monaco.languages.json.jsonDefaults.setDiagnosticsOptions({
          validate: true,
          schemas: [],
        });
      }
    }
  };

  const handleEditorMount = (editor: any, monaco: any) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    editor.onDidChangeCursorPosition((e: any) => {
      const model = editor.getModel();
      const position = e.position;
      const text = model?.getValue();

      if (!text) return;

      const lines = text.split("\n");
      const currentLineIdx = position.lineNumber - 1;
      const pathStack = [];
      let currentIndent = -1;

      for (let i = currentLineIdx; i >= 0; i--) {
        const line = lines[i];
        const indentMatch = line.match(/^(\s*)/);
        const indent = indentMatch ? indentMatch[1].length : 0;

        if (currentIndent === -1 || indent < currentIndent) {
          const keyMatch = line.match(/"([^"]+)"\s*:/);
          if (keyMatch) {
            pathStack.unshift(keyMatch[1]);
            currentIndent = indent;
          } else if (line.trim().startsWith("[")) {
            pathStack.unshift("[]");
            currentIndent = indent;
          }
        }
        if (indent === 0 && line.trim().startsWith("{")) break;
      }

      setCursorPath(pathStack.length > 0 ? pathStack.join(" > ") : "root");
    });
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <EditorHeader
        documentName={documentName}
        onDocumentNameChange={setDocumentName}
        isConnected={isConnected}
        selectedSchemaId={selectedSchemaId}
        onSchemaChange={handleSchemaChange}
        availableSchemas={availableSchemas}
        isValid={isValid}
        onFormat={handleFormat}
        onMinify={handleMinify}
        onGenerateSchema={handleGenerateSchema}
        onGenerateMockData={handleGenerateMockData}
        onConvert={handleConvert}
        showVisualizer={showVisualizer}
        onToggleVisualizer={() => setShowVisualizer(!showVisualizer)}
        onImport={handleImport}
        onExport={handleExport}
        onCopy={handleCopy}
        onDelete={id ? handleDelete : undefined}
        onSave={handleSave}
        isSaving={isSaving}
        hasId={!!id}
      />

      <div className="flex-1 flex overflow-hidden">
        <ConvertModal
          isOpen={showConvertModal}
          onClose={() => setShowConvertModal(false)}
          sqlCode={generatedCode.sql}
          schemaCode={generatedCode.schema}
        />
        {/* Main Editor */}
        <div className="flex-1 flex flex-col relative w-full h-full text-foreground">
          <div className="flex-1 flex overflow-hidden">
            <div className="flex-1 min-w-0">
              <Editor
                height="100%"
                language="json"
                value={jsonContent}
                onChange={handleEditorChange}
                onMount={handleEditorMount}
                theme={isDark ? "vs-dark" : "light"}
                options={{
                  minimap: { enabled: true },
                  fontSize: 14,
                  fontFamily: "JetBrains Mono, Fira Code, monospace",
                  lineNumbers: "on",
                  roundedSelection: true,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  wordWrap: "on",
                  formatOnPaste: true,
                  formatOnType: true,
                  bracketPairColorization: { enabled: true },
                  padding: { top: 16, bottom: 32 },
                }}
              />
            </div>
            {showVisualizer && (
              <div
                className={`w-1/3 min-w-[300px] border-l flex flex-col ${
                  isDark
                    ? "border-dark-700 bg-dark-900"
                    : "border-gray-200 bg-white"
                }`}
              >
                <JsonVisualizer
                  data={(() => {
                    try {
                      return JSON.parse(jsonContent);
                    } catch {
                      return null;
                    }
                  })()}
                />
              </div>
            )}
          </div>
          {/* Breadcrumbs / Path Bar */}
          <div
            className={`flex-none h-8 flex items-center px-4 text-xs font-mono border-t z-10 w-full ${
              isDark
                ? "bg-dark-900 border-dark-800 text-dark-400"
                : "bg-gray-50 border-gray-200 text-gray-500"
            }`}
          >
            <ListTree className="w-3 h-3 mr-2 opacity-70" />
            {cursorPath ? (
              <div className="flex items-center overflow-hidden whitespace-nowrap">
                <span className="opacity-50 flex-shrink-0">root</span>
                {cursorPath === "root"
                  ? null
                  : cursorPath.split(">").map(
                      (part, i) =>
                        part.trim() && (
                          <div key={i} className="flex items-center">
                            <ChevronRight className="w-3 h-3 mx-1 opacity-30 flex-shrink-0" />
                            <span className="hover:text-accent-500 cursor-pointer transition-colors">
                              {part.trim()}
                            </span>
                          </div>
                        ),
                    )}
              </div>
            ) : (
              <span className="opacity-50">Ready</span>
            )}
          </div>
        </div>

        {/* Side Panel */}
        <EditorSidebar stats={stats} parseError={parseError} />
      </div>
    </div>
  );
}
