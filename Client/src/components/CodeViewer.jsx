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

const CodeViewer = ({ conversationId, onClose }) => {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileTree, setFileTree] = useState({});
  const [copied, setCopied] = useState(false);

  // Fetch files from the API
  const fetchFiles = async () => {
    if (!conversationId) return;

    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/files/${conversationId}`);
      const data = await response.json();

      if (data.files) {
        setFiles(data.files);
        buildFileTree(data.files);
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
  const filteredFiles = files.filter(file =>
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

  // Render file tree recursively with premium styling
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
          whileHover={{ x: 4 }}
          className={`flex items-center px-3 py-2 text-sm cursor-pointer rounded-lg transition-all duration-200 group ${isSelected
            ? 'bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-300 border border-blue-500/30 shadow-lg shadow-blue-500/5'
            : 'text-gray-300 hover:bg-white/5 border border-transparent hover:border-white/10'
            }`}
          style={{ paddingLeft: `${depth * 16 + 12}px` }}
          onClick={() => setSelectedFile(item.data)}
        >
          <FileCode2 className={`h-4 w-4 mr-2.5 flex-shrink-0 transition-colors ${isSelected ? 'text-blue-400' : 'text-gray-500 group-hover:text-blue-400'}`} />
          <span className="truncate">{name}</span>
          {item.data.error && (
            <span className="ml-2 px-1.5 py-0.5 bg-red-500/20 border border-red-500/30 text-red-400 text-xs rounded">⚠</span>
          )}
        </motion.div>
      );
    } else {
      return (
        <div key={fullPath}>
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ x: 2 }}
            className={`flex items-center px-3 py-2 text-sm cursor-pointer rounded-lg transition-all duration-200 group ${isExpanded
              ? 'text-amber-300 bg-amber-500/10 border border-amber-500/20'
              : 'text-gray-300 hover:bg-white/5 border border-transparent hover:border-white/10'
              }`}
            style={{ paddingLeft: `${depth * 16 + 12}px` }}
            onClick={() => toggleFolder(fullPath)}
          >
            <motion.div
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronRight className="h-4 w-4 mr-1 text-gray-500" />
            </motion.div>
            <Folder className={`h-4 w-4 mr-2.5 transition-colors ${isExpanded ? 'text-amber-400' : 'text-amber-500/70 group-hover:text-amber-400'}`} />
            <span className="font-medium">{name}</span>
          </motion.div>
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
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

  useEffect(() => {
    // Re-highlight code when selected file changes
    if (selectedFile) {
      Prism.highlightAll();
    }
  }, [selectedFile]);

  return (
    <div className="h-full flex bg-gradient-to-br from-[#0b0c0f] via-[#12141b] to-[#171b24] text-white relative">
      {/* Ambient Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      {/* File Tree Sidebar */}
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="relative w-80 min-w-[280px] max-w-[320px] flex flex-col bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-black/95 backdrop-blur-2xl border-r border-white/10 shadow-2xl z-10"
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-white/10">
          {/* Top row with back button and title */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              {/* Subtle Back Button */}
              <motion.button
                whileHover={{ scale: 1.05, x: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="p-2 rounded-lg bg-orange-500/10 hover:bg-orange-500/25 border border-orange-500/30 hover:border-orange-500/50 transition-all duration-300 group"
                title="Back to Chat"
              >
                <ArrowLeft className="h-4 w-4 text-orange-400 group-hover:text-orange-300 transition-colors" />
              </motion.button>

              <div className="flex items-center space-x-2">
                <div className="w-1 h-4 bg-gradient-to-b from-blue-500 to-indigo-500 rounded-full" />
                <h3 className="font-medium text-white text-sm">Generated Files</h3>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.1, rotate: 180 }}
              whileTap={{ scale: 0.9 }}
              onClick={fetchFiles}
              disabled={loading}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-300 disabled:opacity-50"
              title="Refresh files"
            >
              <RefreshCw className={`h-4 w-4 text-gray-400 ${loading ? 'animate-spin' : ''}`} />
            </motion.button>
          </div>

          {/* Premium Search Input */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-300" />
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
              <input
                type="text"
                placeholder="Search files..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white/5 rounded-xl text-sm border border-white/10 focus:border-blue-500/50 focus:bg-white/10 focus:outline-none transition-all duration-300 placeholder:text-gray-500"
              />
            </div>
          </div>

          {/* File Counter Badge */}
          <div className="mt-3 flex items-center">
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs">
              <FileCode2 className="h-3 w-3 mr-1.5 text-blue-400" />
              <span className="font-medium text-blue-300">{files.length}</span>
              <span className="ml-1 text-gray-400">files</span>
            </span>
          </div>
        </div>

        {/* File Tree */}
        <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="relative">
                <div className="w-10 h-10 border-2 border-blue-500/20 rounded-full" />
                <div className="absolute inset-0 w-10 h-10 border-2 border-transparent border-t-blue-500 rounded-full animate-spin" />
              </div>
              <p className="mt-3 text-sm text-gray-400">Loading files...</p>
            </div>
          ) : searchTerm ? (
            // Show filtered list when searching
            <div className="space-y-1">
              {filteredFiles.map(file => (
                <motion.div
                  key={file.path}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileHover={{ x: 4 }}
                  className={`flex items-center px-3 py-2 text-sm cursor-pointer rounded-lg transition-all duration-200 ${selectedFile?.path === file.path
                    ? 'bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-300 border border-blue-500/30'
                    : 'text-gray-300 hover:bg-white/5 border border-transparent hover:border-white/10'
                    }`}
                  onClick={() => setSelectedFile(file)}
                >
                  <FileCode2 className="h-4 w-4 mr-2.5 flex-shrink-0 text-blue-400" />
                  <span className="truncate">{file.path.replace(/^\/home\/user\/?/, '') || file.name}</span>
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
          {!loading && files.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12 px-4"
            >
              <div className="relative inline-block mb-4">
                <div className="absolute inset-0 bg-gradient-to-br from-gray-500/20 to-gray-600/20 rounded-2xl blur-xl" />
                <div className="relative w-16 h-16 bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50 rounded-2xl flex items-center justify-center">
                  <FileCode2 className="h-8 w-8 text-gray-500" />
                </div>
              </div>
              <p className="text-gray-300 font-medium mb-1">No files generated yet</p>
              <p className="text-gray-500 text-xs">Files will appear here after AI generation</p>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Code Viewer Panel */}
      <div className="flex-1 flex flex-col relative z-0">
        {selectedFile ? (
          <>
            {/* File Header with Premium Styling */}
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-gray-900/80 via-gray-800/80 to-gray-900/80 backdrop-blur-xl border-b border-white/10"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/30 rounded-xl flex items-center justify-center">
                  <Code2 className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-medium text-white">{selectedFile.name}</h3>
                  <p className="text-xs text-gray-400 flex items-center space-x-2">
                    <span>{selectedFile.cleanPath || selectedFile.path.replace(/^\/home\/user\/?/, '') || selectedFile.name}</span>
                    <span className="text-gray-600">•</span>
                    <span className="text-blue-400">{selectedFile.size?.toLocaleString()} chars</span>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => copyToClipboard(selectedFile.content)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-300 ${copied
                    ? 'bg-green-500/20 border border-green-500/30 text-green-400'
                    : 'bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-gray-300 hover:text-white'
                    }`}
                  title="Copy to clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span className="text-sm">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span className="text-sm">Copy</span>
                    </>
                  )}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => downloadFile(selectedFile)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-gray-300 hover:text-white transition-all duration-300"
                  title="Download file"
                >
                  <Download className="h-4 w-4" />
                  <span className="text-sm">Download</span>
                </motion.button>
              </div>
            </motion.div>

            {/* Code Content with Premium Styling */}
            <div className="flex-1 overflow-auto custom-scrollbar bg-gradient-to-br from-gray-950/50 via-gray-900/50 to-gray-950/50">
              <pre className="p-6 text-sm leading-relaxed">
                <code className={`language-${getLanguage(selectedFile.name)}`}>
                  {selectedFile.content}
                </code>
              </pre>
            </div>
          </>
        ) : (
          /* Empty State for Code Viewer */
          <div className="flex-1 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="relative inline-block mb-6">
                {/* Ambient glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-3xl blur-2xl scale-150" />

                <div className="relative w-24 h-24 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-gray-700/50 rounded-3xl flex items-center justify-center backdrop-blur-sm">
                  <FileCode2 className="h-12 w-12 text-gray-500" />
                </div>
              </div>

              <h3 className="text-xl font-medium text-gray-300 mb-2">Select a file to view its content</h3>
              <p className="text-gray-500 text-sm max-w-xs mx-auto">
                Choose a file from the tree on the left to view and explore the generated code
              </p>

              {/* Helpful hint */}
              <div className="mt-6 inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-400">
                <ArrowLeft className="h-3 w-3" />
                <span>Browse files in the sidebar</span>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CodeViewer;

