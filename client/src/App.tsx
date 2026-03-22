import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Layout from "./components/Layout";
import Documents from "./pages/Documents";
import Editor from "./pages/Editor";
import Schemas from "./pages/Schemas";
import { useThemeStore } from "./store/themeStore";

function App() {
  const { isDark } = useThemeStore();

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          className: isDark
            ? "bg-dark-800 text-dark-100 border border-dark-700"
            : "bg-white text-gray-900 border border-gray-200",
          style: isDark
            ? {
                background: "#343541",
                color: "#ececf1",
                border: "1px solid #40414f",
              }
            : {
                background: "#ffffff",
                color: "#111827",
                border: "1px solid #e5e7eb",
              },
          success: {
            iconTheme: {
              primary: "#22c55e",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/documents" replace />} />
          <Route path="editor" element={<Editor />} />
          <Route path="editor/:id" element={<Editor />} />
          <Route path="documents" element={<Documents />} />
          <Route path="schemas" element={<Schemas />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
