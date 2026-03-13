"use client";

/**
 * ConvexDatabaseViewer — Read-only database table viewer for Convex projects
 * 
 * Proxies all requests through the server so deploy keys are never exposed.
 * Matches the existing neobrutalism / TE design system.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Table, RefreshCw, ChevronRight, X, AlertTriangle } from 'lucide-react';
import { convexService } from '@/services/convexService';

export default function ConvexDatabaseViewer({ conversationId, onClose }) {
    const [tables, setTables] = useState([]);
    const [selectedTable, setSelectedTable] = useState(null);
    const [tableData, setTableData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(false);
    const [error, setError] = useState(null);
    const [convexUrl, setConvexUrl] = useState(null);

    // Load table list on mount
    const loadTables = useCallback(async () => {
        if (!conversationId) return;
        setLoading(true);
        setError(null);
        try {
            const result = await convexService.getTables(conversationId);
            setTables(result.tables || []);
            setConvexUrl(result.convexUrl);
        } catch (err) {
            console.error('[ConvexDB] Failed to load tables:', err.message);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [conversationId]);

    useEffect(() => {
        loadTables();
    }, [loadTables]);

    // Load data for a selected table
    const loadTableData = useCallback(async (tableName) => {
        setSelectedTable(tableName);
        setLoadingData(true);
        setError(null);
        try {
            const result = await convexService.getTableData(conversationId, tableName);
            setTableData(result.data);
        } catch (err) {
            console.error(`[ConvexDB] Failed to load table ${tableName}:`, err.message);
            setError(`Could not load table "${tableName}". ${err.message}`);
            setTableData(null);
        } finally {
            setLoadingData(false);
        }
    }, [conversationId]);

    // Get column names from data
    const getColumns = (data) => {
        if (!data || !Array.isArray(data) || data.length === 0) return [];
        const allKeys = new Set();
        data.forEach(row => Object.keys(row).forEach(key => allKeys.add(key)));
        // Put _id first, then sort alphabetically
        const cols = Array.from(allKeys);
        cols.sort((a, b) => {
            if (a === '_id') return -1;
            if (b === '_id') return 1;
            if (a.startsWith('_') && !b.startsWith('_')) return -1;
            if (!a.startsWith('_') && b.startsWith('_')) return 1;
            return a.localeCompare(b);
        });
        return cols;
    };

    // Format cell value
    const formatValue = (value) => {
        if (value === null || value === undefined) return '—';
        if (typeof value === 'boolean') return value ? '✓' : '✗';
        if (typeof value === 'number') return value.toLocaleString();
        if (typeof value === 'object') return JSON.stringify(value).slice(0, 100);
        const str = String(value);
        return str.length > 60 ? str.slice(0, 57) + '...' : str;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="h-full flex flex-col bg-[#FAF8F3]"
        >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b-3 border-black bg-[#E0DDD5]">
                <div className="flex items-center gap-2">
                    <Database className="w-4 h-4" strokeWidth={2.5} />
                    <span className="text-xs font-bold uppercase tracking-wider">CONVEX DATABASE</span>
                    {convexUrl && (
                        <span className="text-[8px] bg-white px-2 py-0.5 border border-black uppercase tracking-wider opacity-60">
                            {convexUrl.replace('https://', '').split('.')[0]}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={loadTables}
                        disabled={loading}
                        className="te-button p-1.5"
                        title="Refresh"
                    >
                        <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} strokeWidth={2.5} />
                    </button>
                    {onClose && (
                        <button onClick={onClose} className="te-button p-1.5">
                            <X className="w-3 h-3" strokeWidth={2.5} />
                        </button>
                    )}
                </div>
            </div>

            {/* Error Banner */}
            {error && (
                <div className="px-4 py-2 bg-[#FF6B35]/10 border-b-2 border-[#FF6B35] flex items-center gap-2">
                    <AlertTriangle className="w-3 h-3 text-[#FF6B35]" strokeWidth={2.5} />
                    <span className="text-[10px] font-bold text-[#FF6B35] uppercase">{error}</span>
                </div>
            )}

            <div className="flex-1 flex overflow-hidden">
                {/* Table List Sidebar */}
                <div className="w-48 border-r-3 border-black overflow-y-auto custom-scrollbar bg-white flex-shrink-0">
                    <div className="p-2">
                        <span className="text-[9px] font-bold uppercase tracking-wider opacity-50 px-2">TABLES</span>
                    </div>
                    {loading ? (
                        <div className="px-4 py-8 text-center">
                            <div className="w-6 h-6 border-2 border-black border-t-transparent animate-spin mx-auto mb-2" style={{ borderRadius: 0 }} />
                            <span className="text-[9px] uppercase tracking-wider opacity-50">Loading...</span>
                        </div>
                    ) : tables.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                            <span className="text-[9px] uppercase tracking-wider opacity-50">No tables found</span>
                        </div>
                    ) : (
                        tables.map((table) => {
                            const tableName = typeof table === 'string' ? table : table.name || table;
                            return (
                                <button
                                    key={tableName}
                                    onClick={() => loadTableData(tableName)}
                                    className={`w-full text-left px-3 py-2 text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-[#FAF8F3] transition-colors border-b border-black/10 ${
                                        selectedTable === tableName ? 'bg-[#FF6B35] text-white' : ''
                                    }`}
                                >
                                    <Table className="w-3 h-3 flex-shrink-0" strokeWidth={2} />
                                    <span className="truncate">{tableName}</span>
                                    <ChevronRight className="w-3 h-3 flex-shrink-0 ml-auto opacity-50" strokeWidth={2} />
                                </button>
                            );
                        })
                    )}
                </div>

                {/* Data Table */}
                <div className="flex-1 overflow-auto custom-scrollbar">
                    {!selectedTable ? (
                        <div className="h-full flex items-center justify-center">
                            <div className="text-center">
                                <Database className="w-8 h-8 mx-auto mb-3 opacity-20" strokeWidth={1.5} />
                                <p className="text-[10px] font-bold uppercase tracking-wider opacity-30">
                                    Select a table to view data
                                </p>
                            </div>
                        </div>
                    ) : loadingData ? (
                        <div className="h-full flex items-center justify-center">
                            <div className="te-pixel-border bg-white p-6 text-center">
                                <div className="w-6 h-6 border-2 border-[#FF6B35] border-t-transparent animate-spin mx-auto mb-2" style={{ borderRadius: 0 }} />
                                <span className="text-[9px] font-bold uppercase tracking-wider">
                                    Loading {selectedTable}...
                                </span>
                            </div>
                        </div>
                    ) : !tableData || (Array.isArray(tableData) && tableData.length === 0) ? (
                        <div className="h-full flex items-center justify-center">
                            <div className="text-center">
                                <Table className="w-8 h-8 mx-auto mb-3 opacity-20" strokeWidth={1.5} />
                                <p className="text-[10px] font-bold uppercase tracking-wider opacity-30">
                                    No data in "{selectedTable}"
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="p-3">
                            {/* Table Header */}
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-[#00D9FF]" />
                                    <span className="text-[10px] font-bold uppercase tracking-wider">
                                        {selectedTable}
                                    </span>
                                    <span className="text-[8px] bg-white px-2 py-0.5 border border-black uppercase">
                                        {Array.isArray(tableData) ? tableData.length : 0} rows
                                    </span>
                                </div>
                                <span className="text-[8px] uppercase tracking-wider opacity-30">READ-ONLY</span>
                            </div>

                            {/* Data Table */}
                            <div className="border-2 border-black overflow-auto">
                                <table className="w-full text-[10px]">
                                    <thead>
                                        <tr className="bg-[#E0DDD5]">
                                            {getColumns(tableData).map(col => (
                                                <th key={col} className="px-3 py-2 text-left font-bold uppercase tracking-wider border-b-2 border-r border-black whitespace-nowrap">
                                                    {col}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(Array.isArray(tableData) ? tableData : []).map((row, i) => (
                                            <tr
                                                key={row._id || i}
                                                className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#FAF8F3]'} hover:bg-[#FFF5F0] transition-colors`}
                                            >
                                                {getColumns(tableData).map(col => (
                                                    <td key={col} className="px-3 py-1.5 border-b border-r border-black/10 whitespace-nowrap max-w-[200px] truncate font-mono">
                                                        {formatValue(row[col])}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
