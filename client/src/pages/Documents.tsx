import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  FileJson, 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  Clock,
  FileText,
  MoreVertical,
  Download
} from 'lucide-react'
import { useEditorStore } from '../store/editorStore'
import { useThemeStore } from '../store/themeStore'

export default function Documents() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeMenu, setActiveMenu] = useState<string | null>(null)
  const { isDark } = useThemeStore()
  
  const { documents, fetchDocuments, deleteDocument, isLoading } = useEditorStore()

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  const filteredDocuments = documents.filter(doc =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (window.confirm('Are you sure you want to delete this document?')) {
      await deleteDocument(id)
    }
    setActiveMenu(null)
  }

  const handleExport = (e: React.MouseEvent, doc: any) => {
    e.stopPropagation()
    const blob = new Blob([JSON.stringify(doc.content, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${doc.name.replace(/\s+/g, '_')}.json`
    a.click()
    URL.revokeObjectURL(url)
    setActiveMenu(null)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPreview = (content: object) => {
    const str = JSON.stringify(content)
    return str.length > 100 ? str.substring(0, 100) + '...' : str
  }

  return (
    <div className={`min-h-screen p-8 ${isDark ? '' : 'bg-gray-50'}`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-dark-100' : 'text-gray-900'}`}>Documents</h1>
            <p className={isDark ? 'text-dark-400' : 'text-gray-600'}>Manage your saved JSON documents</p>
          </div>
          <button
            onClick={() => navigate('/editor')}
            className="btn btn-primary"
          >
            <Plus className="w-5 h-5" />
            New Document
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${isDark ? 'text-dark-500' : 'text-gray-400'}`} />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`input pl-12 ${isDark ? '' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'}`}
          />
        </div>

        {/* Documents Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-500"></div>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className={`card p-12 text-center ${isDark ? '' : 'bg-white border-gray-200'}`}>
            <FileText className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-dark-600' : 'text-gray-400'}`} />
            <h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-dark-300' : 'text-gray-700'}`}>
              {searchQuery ? 'No documents found' : 'No documents yet'}
            </h3>
            <p className={`mb-6 ${isDark ? 'text-dark-500' : 'text-gray-500'}`}>
              {searchQuery 
                ? 'Try a different search term'
                : 'Create your first JSON document to get started'
              }
            </p>
            {!searchQuery && (
              <button
                onClick={() => navigate('/editor')}
                className="btn btn-primary"
              >
                <Plus className="w-5 h-5" />
                Create Document
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocuments.map((doc) => (
              <div
                key={doc.id}
                onClick={() => navigate(`/editor/${doc.id}`)}
                className={`card p-5 cursor-pointer transition-all duration-200 group relative ${
                  isDark 
                    ? 'hover:border-dark-600' 
                    : 'bg-white border-gray-200 hover:border-gray-400 hover:shadow-md'
                }`}
              >
                {/* Menu Button */}
                <div className="absolute top-4 right-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setActiveMenu(activeMenu === doc.id ? null : doc.id)
                    }}
                    className={`p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity ${
                      isDark 
                        ? 'hover:bg-dark-700 text-dark-500 hover:text-dark-300' 
                        : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  
                  {/* Dropdown Menu */}
                  {activeMenu === doc.id && (
                    <div className={`absolute right-0 top-full mt-1 w-40 rounded-lg shadow-xl z-10 ${
                      isDark ? 'bg-dark-800 border border-dark-700' : 'bg-white border border-gray-200'
                    }`}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/editor/${doc.id}`)
                        }}
                        className={`w-full flex items-center gap-2 px-4 py-2 text-sm ${
                          isDark 
                            ? 'text-dark-300 hover:bg-dark-700 hover:text-dark-100' 
                            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={(e) => handleExport(e, doc)}
                        className={`w-full flex items-center gap-2 px-4 py-2 text-sm ${
                          isDark 
                            ? 'text-dark-300 hover:bg-dark-700 hover:text-dark-100' 
                            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                      >
                        <Download className="w-4 h-4" />
                        Export
                      </button>
                      <button
                        onClick={(e) => handleDelete(e, doc.id)}
                        className={`w-full flex items-center gap-2 px-4 py-2 text-sm text-error-400 ${
                          isDark ? 'hover:bg-dark-700' : 'hover:bg-gray-100'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                {/* Icon */}
                <div className="w-12 h-12 bg-accent-500/10 rounded-xl flex items-center justify-center mb-4">
                  <FileJson className="w-6 h-6 text-accent-400" />
                </div>

                {/* Title */}
                <h3 className={`text-lg font-semibold mb-2 pr-8 ${isDark ? 'text-dark-100' : 'text-gray-900'}`}>
                  {doc.name}
                </h3>

                {/* Preview */}
                <p className={`text-sm font-mono mb-4 line-clamp-2 break-all ${isDark ? 'text-dark-500' : 'text-gray-500'}`}>
                  {getPreview(doc.content)}
                </p>

                {/* Footer */}
                <div className={`flex items-center gap-2 text-xs ${isDark ? 'text-dark-500' : 'text-gray-500'}`}>
                  <Clock className="w-3.5 h-3.5" />
                  <span>Updated {formatDate(doc.updated_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
