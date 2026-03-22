// New component for toolbar button to clean up Editor code
export const ToolbarButton = ({
  onClick,
  icon: Icon,
  title,
  active = false,
}: any) => (
  <button
    onClick={onClick}
    className={`p-2 rounded-md transition-colors ${
      active
        ? "bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400"
        : "text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-dark-400 dark:hover:bg-dark-700 dark:hover:text-dark-100"
    }`}
    title={title}
  >
    <Icon className="w-4 h-4" />
  </button>
);
