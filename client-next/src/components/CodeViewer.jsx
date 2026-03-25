import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, File, Folder, Search, Copy, Download, RefreshCw, X, ArrowLeft, Check, Code2, FileCode2 } from 'lucide-react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-css';

const CodeViewer = ({ conversationId, onClose, streamedFiles = [], isGenerating = false }) => {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileTree, setFileTree] = useState({});
  const [copied, setCopied] = useState(false);

  // Merge streamed files with fetched files (streamed takes priority)
  const mergedFiles = React.useMemo(() => {
    const fileMap = new Map();
    // Add fetched files first
    files.forEach(f => fileMap.set(f.path, f));
    // Overlay streamed files (latest version wins)
    streamedFiles.forEach(f => fileMap.set(f.path, f));
    return Array.from(fileMap.values());
  }, [files, streamedFiles]);

  // Rebuild file tree whenever merged files change
  useEffect(() => {
    if (mergedFiles.length > 0) {
      buildFileTree(mergedFiles);
    }
  }, [mergedFiles]);

  // Auto-select latest streamed file as it arrives
  useEffect(() => {
    if (streamedFiles.length > 0 && isGenerating) {
      const latestFile = streamedFiles[streamedFiles.length - 1];
      setSelectedFile(latestFile);
    }
  }, [streamedFiles, isGenerating]);

  // Fetch files from the API (for completed sessions)
  const fetchFiles = async () => {
    if (!conversationId) return;

    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/files/${conversationId}`);
      const data = await response.json();

      if (data.files) {
        setFiles(data.files);
        // Auto-select first file if none selected
        if (!selectedFile && data.files.length > 0) {
          setSelectedFile(data.files[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setLoading(false);
    }
  };

  // Build a tree structure from flat file list, excluding home/user path
  const buildFileTree = (fileList) => {
    const tree = {};

    fileList.forEach(file => {
      // Remove /home/user/ prefix and clean up the path
      let cleanPath = file.path.replace(/^\/home\/user\/?/, '');
      if (!cleanPath) cleanPath = file.name; // If path becomes empty, use filename

      const pathParts = cleanPath.split('/').filter(part => part.length > 0);
      let current = tree;

      pathParts.forEach((part, index) => {
        if (index === pathParts.length - 1) {
          // This is a file
          current[part] = { type: 'file', data: { ...file, cleanPath } };
        } else {
          // This is a directory
          if (!current[part] || current[part].type !== 'directory') {
            current[part] = { type: 'directory', children: {} };
          }
          current = current[part].children;
        }
      });
    });

    setFileTree(tree);
    // Auto-expand root folders
    const rootKeys = Object.keys(tree);
    setExpandedFolders(new Set(rootKeys));
  };

  // Get language for Prism syntax highlighting
  const getLanguage = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    const langMap = {
      js: 'javascript',
      jsx: 'jsx',
      ts: 'typescript',
      tsx: 'tsx',
      json: 'json',
      css: 'css',
      html: 'html'
    };
    return langMap[ext] || 'text';
  };

  // Toggle folder expansion
  const toggleFolder = (folderPath) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(folderPath)) {
        newSet.delete(folderPath);
      } else {
        newSet.add(folderPath);
      }
      return newSet;
    });
  };

  // Filter files based on search term
  const filteredFiles = mergedFiles.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.path.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Copy file content to clipboard
  const copyToClipboard = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Download file
  const downloadFile = (file) => {
    const blob = new Blob([file.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Render file tree recursively with TE styling
  const renderTreeItem = (name, item, path = '', depth = 0) => {
    const fullPath = path ? `${path}/${name}` : name;
    const isExpanded = expandedFolders.has(fullPath);

    if (item.type === 'file') {
      const isSelected = selectedFile?.path === item.data.path;
      return (
        <motion.div
          key={fullPath}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className={`flex items-center px-3 py-1.5 text-xs cursor-pointer transition-all duration-100 mb-0.5 rounded-sm ${isSelected
            ? 'bg-white text-black font-bold border-l-[3px] border-l-[#FF6B35] shadow-sm border-y-0 border-r-0'
            : 'bg-transparent text-black/70 hover:bg-black/5 border-l-[3px] border-l-transparent'
            }`}
          style={{ paddingLeft: `${depth * 16 + 12}px` }}
          onClick={() => setSelectedFile(item.data)}
        >
          <FileCode2 className={`h-3.5 w-3.5 mr-2 flex-shrink-0 ${isSelected ? 'text-[#FF6B35]' : 'text-black/40'}`} strokeWidth={2} />
          <span className="truncate text-[11px] tracking-wide">{name}</span>
          {item.data.error && (
            <span className="ml-2 px-1.5 py-0.5 bg-[#FF6B35] border border-black text-white text-[10px] font-bold">!</span>
          )}
        </motion.div>
      );
    } else {
      return (
        <div key={fullPath}>
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={`flex items-center px-3 py-1.5 text-xs cursor-pointer transition-all duration-100 mb-0.5 rounded-sm ${isExpanded
              ? 'bg-black/10 text-black font-bold'
              : 'bg-transparent text-black/70 hover:bg-black/5'
              }`}
            style={{ paddingLeft: `${depth * 16 + 12}px` }}
            onClick={() => toggleFolder(fullPath)}
          >
            <motion.div
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.15 }}
            >
              <ChevronRight className="h-3.5 w-3.5 mr-1 text-black/50" strokeWidth={2} />
            </motion.div>
            <Folder className={`h-3.5 w-3.5 mr-2 ${isExpanded ? 'text-[#FFD700]' : 'text-[#FFD700]/60'}`} strokeWidth={2} />
            <span className="tracking-wide text-[11px] font-semibold">{name}</span>
          </motion.div>
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden"
              >
                {Object.entries(item.children)
                  .sort(([, a], [, b]) => {
                    if (a.type === b.type) return 0;
                    return a.type === 'directory' ? -1 : 1;
                  })
                  .map(([childName, childItem]) =>
                    renderTreeItem(childName, childItem, fullPath, depth + 1)
                  )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [conversationId]);

  // Re-fetch full file list when generation completes
  useEffect(() => {
    if (!isGenerating && conversationId) {
      fetchFiles();
    }
  }, [isGenerating]);

  useEffect(() => {
    // Re-highlight code when selected file changes
    if (selectedFile) {
      Prism.highlightAll();
    }
  }, [selectedFile]);

  return (
    <div className="h-full flex bg-[#1A1A1A] text-white relative font-mono">
      {/* TE Code Viewer Styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Mono:wght@300;400;500&display=swap');
        
        .code-viewer-content * {
          font-family: 'DM Mono', 'Space Mono', monospace !important;
        }
        
        .te-code-scrollbar::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }
        
        .te-code-scrollbar::-webkit-scrollbar-track {
          background: #1e1e1e;
        }
        
        .te-code-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 107, 53, 0.45);
          border-radius: 5px;
          border: 2px solid #1e1e1e;
          transition: background 0.2s ease;
        }
        
        .te-code-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 107, 53, 0.75);
        }

        .te-code-scrollbar::-webkit-scrollbar-corner {
          background: #1e1e1e;
        }
        
        .te-scanlines {
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 0, 0, 0.1) 2px,
            rgba(0, 0, 0, 0.1) 4px
          );
          pointer-events: none;
        }

        .code-viewer-content pre[class*="language-"],
        .code-viewer-content pre,
        .code-viewer-content code[class*="language-"],
        .code-viewer-content code {
          white-space: pre !important;
          word-wrap: normal !important;
          word-break: normal !important;
          overflow-wrap: normal !important;
        }
      `}</style>

      {/* File Tree Sidebar */}
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="relative w-80 min-w-[280px] max-w-[320px] flex flex-col bg-[#FAF8F3] border-r-2 border-black/20 z-10"
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b-3 border-black">
          {/* Top row with back button and title */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              {/* Back Button */}
              <button
                onClick={onClose}
                className="p-2 bg-[#FF6B35] border-2 border-black hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[2px_2px_0_0_#000] transition-all"
                title="Back to Chat"
              >
                <ArrowLeft className="h-4 w-4 text-white" strokeWidth={2.5} />
              </button>

              <div className="flex items-center space-x-2">
                <div className="w-1 h-5 bg-[#00D9FF]" />
                <h3 className="font-bold text-black text-xs uppercase tracking-widest">Generated Files</h3>
              </div>
            </div>

            <button
              onClick={fetchFiles}
              disabled={loading}
              className="p-2 bg-[#FAF8F3] border-2 border-black hover:bg-[#E0DDD5] disabled:opacity-50 transition-all"
              title="Refresh files"
            >
              <RefreshCw className={`h-4 w-4 text-black ${loading ? 'animate-spin' : ''}`} strokeWidth={2.5} />
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <div className="border-2 border-black bg-white flex items-center">
              <Search className="h-4 w-4 ml-3 text-black/50" strokeWidth={2.5} />
              <input
                type="text"
                placeholder="SEARCH FILES..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 bg-transparent text-xs font-medium placeholder-black/30 focus:outline-none uppercase tracking-wider text-black"
              />
            </div>
          </div>

          {/* File Counter Badge */}
          <div className="mt-3 flex items-center gap-2">
            <div className="px-3 py-1.5 bg-[#00D9FF] border-2 border-black inline-flex items-center">
              <FileCode2 className="h-3 w-3 mr-1.5 text-black" strokeWidth={2.5} />
              <span className="font-bold text-black text-[10px] uppercase tracking-wider">{mergedFiles.length} Files</span>
            </div>
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="px-3 py-1.5 bg-[#FF6B35] border-2 border-black inline-flex items-center gap-1.5"
              >
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-2 h-2 bg-white"
                />
                <span className="font-bold text-white text-[10px] uppercase tracking-wider">STREAMING</span>
              </motion.div>
            )}
          </div>
        </div>

        {/* File Tree */}
        <div className="flex-1 overflow-y-auto p-3 te-code-scrollbar bg-[#E0DDD5]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-10 h-10 border-4 border-[#FF6B35] border-t-transparent animate-spin" style={{ borderRadius: 0 }} />
              <p className="mt-3 text-xs text-black/50 uppercase tracking-widest">Loading files...</p>
            </div>
          ) : searchTerm ? (
            // Show filtered list when searching
            <div className="space-y-1">
              {filteredFiles.map(file => (
                <motion.div
                  key={file.path}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex items-center px-3 py-2 text-xs cursor-pointer transition-all rounded-sm border-l-[3px] border-t-0 border-r-0 border-b-0 ${selectedFile?.path === file.path
                    ? 'bg-white text-black font-bold border-l-[#FF6B35] shadow-sm'
                    : 'bg-transparent text-black/70 hover:bg-black/5 border-l-transparent'
                    }`}
                  onClick={() => setSelectedFile(file)}
                >
                  <FileCode2 className={`h-4 w-4 mr-2.5 flex-shrink-0 ${selectedFile?.path === file.path ? 'text-[#FF6B35]' : 'text-black/40'}`} strokeWidth={2.5} />
                  <span className="truncate uppercase tracking-wider">{file.path.replace(/^\/home\/user\/?/, '') || file.name}</span>
                </motion.div>
              ))}
            </div>
          ) : (
            // Show tree structure
            <div className="space-y-0.5">
              {Object.entries(fileTree)
                .sort(([, a], [, b]) => {
                  if (a.type === b.type) return 0;
                  return a.type === 'directory' ? -1 : 1;
                })
                .map(([name, item]) => renderTreeItem(name, item))}
            </div>
          )}

          {/* Empty State */}
          {!loading && mergedFiles.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12 px-4"
            >
              <div className="w-16 h-16 bg-[#FAF8F3] border-3 border-black mx-auto mb-4 flex items-center justify-center">
                <FileCode2 className="h-8 w-8 text-black/30" strokeWidth={2.5} />
              </div>
              <p className="text-black font-bold text-xs uppercase tracking-widest mb-1">{isGenerating ? 'Waiting for files...' : 'No files yet'}</p>
              <p className="text-black/50 text-[10px] uppercase tracking-wider">{isGenerating ? 'Files will appear here as they are generated' : 'Files will appear after AI generation'}</p>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Code Viewer Panel */}
      <div className="flex-1 min-w-0 flex flex-col relative z-0 code-viewer-content">
        {/* Scanline Effect */}
        <div className="absolute inset-0 te-scanlines z-10 pointer-events-none" />

        {selectedFile ? (
          <>
            {/* File Header with TE Styling */}
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="flex items-center justify-between px-5 py-2.5 bg-[#1A1A1A]"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-[#FF6B35] border-2 border-[#FF6B35] flex items-center justify-center">
                  <Code2 className="h-5 w-5 text-white" strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm uppercase tracking-wider">{selectedFile.name}</h3>
                  <p className="text-xs text-white/50 flex items-center space-x-2 uppercase tracking-wider">
                    <span>{selectedFile.cleanPath || selectedFile.path.replace(/^\/home\/user\/?/, '') || selectedFile.name}</span>
                    <span className="text-[#FF6B35]">•</span>
                    <span className="text-[#00D9FF]">{selectedFile.size?.toLocaleString()} chars</span>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => copyToClipboard(selectedFile.content)}
                  className={`flex items-center space-x-2 px-3 py-2 border-2 transition-all text-xs font-bold uppercase tracking-wider ${copied
                    ? 'bg-[#00D9FF] border-[#00D9FF] text-black'
                    : 'bg-transparent border-white/30 text-white hover:border-white hover:bg-white/10'
                    }`}
                  title="Copy to clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" strokeWidth={2.5} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => downloadFile(selectedFile)}
                  className="flex items-center space-x-2 px-3 py-2 border-2 border-white/30 text-white hover:border-white hover:bg-white/10 transition-all text-xs font-bold uppercase tracking-wider"
                  title="Download file"
                >
                  <Download className="h-4 w-4" strokeWidth={2.5} />
                  <span>Download</span>
                </button>
              </div>
            </motion.div>

            {/* Code Content with TE Styling */}
            <div className="flex-1 overflow-auto te-code-scrollbar bg-[#1A1A1A] relative">
              <pre className="px-4 pb-4 pt-2 text-sm leading-relaxed te-code-scrollbar">
                <code className={`language-${getLanguage(selectedFile.name)}`}>
                  {selectedFile.content}
                </code>
              </pre>
            </div>
          </>
        ) : (
          /* Empty State for Code Viewer */
          <div className="flex-1 flex items-center justify-center bg-[#1A1A1A]">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="w-24 h-24 bg-[#2A2A2A] border-3 border-[#FF6B35] mx-auto mb-6 flex items-center justify-center">
                <FileCode2 className="h-12 w-12 text-[#FF6B35]" strokeWidth={2} />
              </div>

              <h3 className="text-lg font-bold text-white uppercase tracking-widest mb-2">Select a File</h3>
              <div className="w-16 h-0.5 bg-[#FF6B35] mx-auto mb-4" />
              <p className="text-white/50 text-xs max-w-xs mx-auto uppercase tracking-wider leading-relaxed">
                Choose a file from the tree on the left to view the generated code
              </p>

              {/* Helpful hint */}
              <div className="mt-6 inline-flex items-center space-x-2 px-4 py-2 bg-[#2A2A2A] border-2 border-white/20 text-xs text-white/50 uppercase tracking-wider">
                <ArrowLeft className="h-3 w-3" strokeWidth={2.5} />
                <span>Browse files in the sidebar</span>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CodeViewer;
