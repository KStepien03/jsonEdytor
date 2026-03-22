import { create } from "zustand";
import axios from "axios";
import toast from "react-hot-toast";

export interface JsonDocument {
  id: string;
  name: string;
  content: object;
  schema?: object;
  created_at: string;
  updated_at: string;
}

interface EditorState {
  documents: JsonDocument[];
  currentDocument: JsonDocument | null;
  isLoading: boolean;
  isSaving: boolean;
  validationErrors: ValidationError[];
  isConnected: boolean;
  lastSavedAt: Date | null;
  availableSchemas: any[];

  checkConnection: () => Promise<void>;
  fetchDocuments: () => Promise<void>;
  fetchDocument: (id: string) => Promise<void>;
  createDocument: (
    name: string,
    content: object,
  ) => Promise<JsonDocument | null>;
  updateDocument: (id: string, updates: Partial<JsonDocument>) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
  setCurrentDocument: (doc: JsonDocument | null) => void;
  setValidationErrors: (errors: ValidationError[]) => void;
  saveDraft: (id: string, content: string) => void;
  loadDraft: (id: string) => string | null;
  fetchSchemas: () => Promise<void>;
}

export interface ValidationError {
  path: string;
  message: string;
  type: "error" | "warning";
}

const API_URL = "/api";

export const useEditorStore = create<EditorState>((set, get) => ({
  documents: [],
  currentDocument: null,
  isLoading: false,
  isSaving: false,
  validationErrors: [],
  isConnected: true,
  lastSavedAt: null,
  availableSchemas: [],

  checkConnection: async () => {
    try {
      await axios.get(`${API_URL}/health`);
      set({ isConnected: true });
    } catch (error) {
      set({ isConnected: false });
    }
  },

  fetchDocuments: async () => {
    set({ isLoading: true });
    try {
      const response = await axios.get(`${API_URL}/documents`);
      set({ documents: response.data, isConnected: true });
    } catch (error) {
      set({ isConnected: false });
      toast.error("Failed to fetch documents - backend offline");
      console.error("Error fetching documents:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchDocument: async (id: string) => {
    set({ isLoading: true });
    try {
      const response = await axios.get(`${API_URL}/documents/${id}`);
      set({ currentDocument: response.data, isConnected: true });
    } catch (error) {
      set({ isConnected: false });
      toast.error("Failed to fetch document");
      console.error("Error fetching document:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  createDocument: async (name: string, content: object) => {
    set({ isSaving: true });
    try {
      const response = await axios.post(`${API_URL}/documents`, {
        name,
        content,
      });
      const newDoc = response.data;
      set((state) => ({
        documents: [...state.documents, newDoc],
        currentDocument: newDoc,
        isConnected: true,
      }));
      toast.success("Document created successfully");
      return newDoc;
    } catch (error) {
      set({ isConnected: false });
      toast.error("Failed to create document");
      console.error("Error creating document:", error);
      return null;
    } finally {
      set({ isSaving: false });
    }
  },

  updateDocument: async (id: string, updates: Partial<JsonDocument>) => {
    set({ isSaving: true });
    try {
      const response = await axios.put(`${API_URL}/documents/${id}`, updates);
      const updatedDoc = response.data;
      set((state) => ({
        documents: state.documents.map((d) => (d.id === id ? updatedDoc : d)),
        currentDocument:
          state.currentDocument?.id === id ? updatedDoc : state.currentDocument,
        isConnected: true,
      }));
      toast.success("Document saved successfully");
    } catch (error) {
      toast.error("Failed to save document");
      console.error("Error updating document:", error);
    } finally {
      set({ isSaving: false });
    }
  },

  deleteDocument: async (id: string) => {
    try {
      await axios.delete(`${API_URL}/documents/${id}`);
      set((state) => ({
        documents: state.documents.filter((d) => d.id !== id),
        currentDocument:
          state.currentDocument?.id === id ? null : state.currentDocument,
      }));
      toast.success("Document deleted successfully");
    } catch (error) {
      toast.error("Failed to delete document");
      console.error("Error deleting document:", error);
    }
  },

  setCurrentDocument: (doc) => set({ currentDocument: doc }),

  setValidationErrors: (errors) => set({ validationErrors: errors }),

  saveDraft: (id: string, content: string) => {
    localStorage.setItem(`draft_${id}`, content);
    set({ lastSavedAt: new Date() });
  },

  loadDraft: (id: string) => {
    return localStorage.getItem(`draft_${id}`);
  },

  fetchSchemas: async () => {
    try {
      const response = await axios.get(`${API_URL}/schemas`);
      set({ availableSchemas: response.data });
    } catch (error) {
      console.error("Error fetching schemas:", error);
    }
  },

  createSchema: async (name: string, schema: object, description?: string) => {
    try {
      await axios.post(`${API_URL}/schemas`, { name, schema, description });
      get().fetchSchemas();
      toast.success("Schema created");
    } catch (error) {
      toast.error("Failed to create schema");
    }
  },

  updateSchema: async (
    id: string,
    name: string,
    schema: object,
    description?: string,
  ) => {
    try {
      await axios.put(`${API_URL}/schemas/${id}`, {
        name,
        schema,
        description,
      });
      get().fetchSchemas();
      toast.success("Schema updated");
    } catch (error) {
      toast.error("Failed to update schema");
    }
  },

  deleteSchema: async (id: string) => {
    try {
      await axios.delete(`${API_URL}/schemas/${id}`);
      set((state) => ({
        availableSchemas: state.availableSchemas.filter((s) => s.id !== id),
      }));
      toast.success("Schema deleted");
    } catch (error) {
      toast.error("Failed to delete schema");
    }
  },
}));
