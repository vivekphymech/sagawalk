import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, File, Folder, Search, Copy, Download, RefreshCw, X } from 'lucide-react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-css';

const CodeViewer = ({ requestId, onClose }) => {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileTree, setFileTree] = useState({});

  // Fetch files from the API
  const fetchFiles = async () => {
    if (!requestId) return;
    
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/files/${requestId}`);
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
      // You could add a toast notification here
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

  // Render file tree recursively
  const renderTreeItem = (name, item, path = '', depth = 0) => {
    const fullPath = path ? `${path}/${name}` : name;
    const isExpanded = expandedFolders.has(fullPath);
    
    if (item.type === 'file') {
      return (
        <motion.div
          key={fullPath}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className={`flex items-center px-2 py-1 text-sm cursor-pointer rounded transition-colors ${
            selectedFile?.path === item.data.path
              ? 'bg-orange-500/20 text-orange-300'
              : 'text-gray-300 hover:bg-gray-700/50'
          }`}
          style={{ paddingLeft: `${depth * 20 + 8}px` }}
          onClick={() => setSelectedFile(item.data)}
        >
          <File className="h-4 w-4 mr-2 flex-shrink-0" />
          <span className="truncate">{name}</span>
          {item.data.error && (
            <span className="ml-2 text-red-400 text-xs">⚠</span>
          )}
        </motion.div>
      );
    } else {
      return (
        <div key={fullPath}>
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center px-2 py-1 text-sm cursor-pointer text-gray-300 hover:bg-gray-700/50 rounded transition-colors"
            style={{ paddingLeft: `${depth * 20 + 8}px` }}
            onClick={() => toggleFolder(fullPath)}
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 mr-1" />
            ) : (
              <ChevronRight className="h-4 w-4 mr-1" />
            )}
            <Folder className="h-4 w-4 mr-2 text-blue-400" />
            <span>{name}</span>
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
  }, [requestId]);

  useEffect(() => {
    // Re-highlight code when selected file changes
    if (selectedFile) {
      Prism.highlightAll();
    }
  }, [selectedFile]);

  return (
    <div className="h-full flex bg-[#0e1014] text-white">
      {/* File Tree Sidebar */}
      <div className="w-80 border-r border-gray-700 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-orange-300">Generated Files</h3>
            <div className="flex items-center space-x-2">
              <button
                onClick={fetchFiles}
                disabled={loading}
                className="p-1 rounded hover:bg-gray-700 transition-colors disabled:opacity-50"
                title="Refresh files"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              {onClose && (
                <button
                  onClick={onClose}
                  className="p-1 rounded hover:bg-gray-700 transition-colors text-gray-400 hover:text-white"
                  title="Close code view"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 rounded text-sm border border-gray-600 focus:border-orange-500 focus:outline-none"
            />
          </div>
          
          <div className="mt-2 text-xs text-gray-400">
            {files.length} files
          </div>
        </div>
        
        {/* File Tree */}
        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin text-orange-500" />
            </div>
          ) : searchTerm ? (
            // Show filtered list when searching
            <div className="space-y-1">
              {filteredFiles.map(file => (
                <motion.div
                  key={file.path}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex items-center px-2 py-1 text-sm cursor-pointer rounded transition-colors ${
                    selectedFile?.path === file.path
                      ? 'bg-orange-500/20 text-orange-300'
                      : 'text-gray-300 hover:bg-gray-700/50'
                  }`}
                  onClick={() => setSelectedFile(file)}
                >
                  <File className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate">{file.path.replace(/^\/home\/user\/?/, '') || file.name}</span>
                </motion.div>
              ))}
            </div>
          ) : (
            // Show tree structure
            <div className="space-y-1">
              {Object.entries(fileTree)
                .sort(([, a], [, b]) => {
                  if (a.type === b.type) return 0;
                  return a.type === 'directory' ? -1 : 1;
                })
                .map(([name, item]) => renderTreeItem(name, item))}
            </div>
          )}
          
          {!loading && files.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <File className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No files generated yet</p>
              <p className="text-xs mt-1">Files will appear here after AI generation</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Code Viewer */}
      <div className="flex-1 flex flex-col">
        {selectedFile ? (
          <>
            {/* File Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <div className="flex items-center">
                <File className="h-5 w-5 mr-2 text-blue-400" />
                <span className="font-medium">{selectedFile.name}</span>
                <span className="ml-2 text-xs text-gray-400">
                  {selectedFile.cleanPath || selectedFile.path.replace(/^\/home\/user\/?/, '') || selectedFile.name} • {selectedFile.size} chars
                </span>
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => copyToClipboard(selectedFile.content)}
                  className="p-2 rounded hover:bg-gray-700 transition-colors"
                  title="Copy to clipboard"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  onClick={() => downloadFile(selectedFile)}
                  className="p-2 rounded hover:bg-gray-700 transition-colors"
                  title="Download file"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            {/* Code Content */}
            <div className="flex-1 overflow-auto">
              <pre className="p-4 text-sm">
                <code className={`language-${getLanguage(selectedFile.name)}`}>
                  {selectedFile.content}
                </code>
              </pre>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <File className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg mb-2">Select a file to view its content</p>
              <p className="text-sm">Choose a file from the tree on the left</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CodeViewer;
