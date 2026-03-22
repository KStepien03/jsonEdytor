import { useState } from "react";
import { ChevronRight, ChevronDown, ListTree } from "lucide-react";
import { useThemeStore } from "../store/themeStore";

interface JsonTreeProps {
  data: any;
  name?: string;
  isLast?: boolean;
  initialOpen?: boolean;
}

const JsonTreeNode = ({ data, name, initialOpen = false }: JsonTreeProps) => {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const { isDark } = useThemeStore();

  const isObject = typeof data === "object" && data !== null;
  const isArray = Array.isArray(data);
  const isEmpty = isObject && Object.keys(data).length === 0;

  // Colors based on type
  const getValueStyle = (val: any) => {
    if (typeof val === "string") return "text-green-600 dark:text-green-400";
    if (typeof val === "number") return "text-blue-600 dark:text-blue-400";
    if (typeof val === "boolean") return "text-purple-600 dark:text-purple-400";
    if (val === null) return "text-gray-500 italic";
    return "";
  };

  const safeStringify = (val: any) => {
    if (typeof val === "string") return `"${val}"`;
    return String(val);
  };

  if (!isObject) {
    return (
      <div className="ml-5 font-mono text-sm py-0.5 hover:bg-gray-100 dark:hover:bg-dark-800 rounded px-1 flex">
        {name && (
          <span
            className={`mr-1 ${isDark ? "text-purple-400" : "text-purple-700"} font-semibold`}
          >
            {name}:
          </span>
        )}
        <span className={`${getValueStyle(data)}`}>{safeStringify(data)}</span>
      </div>
    );
  }

  // Object or Array
  const typeLabel = isArray ? `Array[${data.length}]` : "Object";
  const keys = Object.keys(data);

  return (
    <div className="ml-1 font-mono text-sm">
      <div
        className="flex items-center cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-800 rounded px-1 py-0.5"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
      >
        <div className="w-4 h-4 mr-1 flex items-center justify-center text-gray-400">
          {!isEmpty &&
            (isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
        </div>

        {name && (
          <span
            className={`mr-1 ${isDark ? "text-purple-400" : "text-purple-700"} font-semibold`}
          >
            {name}:
          </span>
        )}
        <span className="text-gray-400 text-xs italic">{typeLabel}</span>
      </div>

      {isOpen && !isEmpty && (
        <div className="border-l border-gray-200 dark:border-dark-700 ml-2.5 pl-1">
          {keys.map((key, index) => (
            <JsonTreeNode
              key={key}
              name={isArray ? index.toString() : key}
              data={data[key as any]}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default function JsonVisualizer({ data }: { data: any }) {
  const { isDark } = useThemeStore();

  if (!data)
    return (
      <div className="p-4 text-gray-500 text-center">No data to visualize</div>
    );

  return (
    <div
      className={`h-full overflow-auto p-2 ${isDark ? "bg-dark-900" : "bg-gray-50"}`}
    >
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-200 dark:border-dark-700">
        <ListTree className="w-4 h-4 text-gray-500" />
        <span className="text-xs font-semibold uppercase text-gray-500">
          Structure
        </span>
      </div>
      <JsonTreeNode data={data} initialOpen={true} />
    </div>
  );
}
