import React, { useState, useRef, useEffect } from 'react';
import { Terminal, X, ChevronDown, ChevronUp, AlertCircle, CheckCircle, Clock, Zap } from 'lucide-react';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'error' | 'warning';
  message: string;
  details?: string;
}

interface LogsPanelProps {
  logs: LogEntry[];
  isVisible: boolean;
  onToggle: () => void;
  onClear: () => void;
}

const LogsPanel: React.FC<LogsPanelProps> = ({ logs, isVisible, onToggle, onClear }) => {
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll al final cuando hay nuevos logs
  useEffect(() => {
    if (logsEndRef.current && isVisible) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isVisible]);

  const getLogIcon = (level: LogEntry['level']) => {
    switch (level) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-yellow-400" />;
      default:
        return <Clock className="w-4 h-4 text-blue-400" />;
    }
  };

  const getLogColor = (level: LogEntry['level']) => {
    switch (level) {
      case 'success':
        return 'text-green-400';
      case 'error':
        return 'text-red-400';
      case 'warning':
        return 'text-yellow-400';
      default:
        return 'text-blue-400';
    }
  };

  if (!isVisible) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={onToggle}
          className="bg-gray-800 border border-gray-700 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
        >
          <Terminal className="w-4 h-4" />
          Logs ({logs.length})
          <ChevronUp className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-700 z-50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-green-400" />
          <span className="font-semibold text-white">Logs del Sistema</span>
          <span className="text-sm text-gray-400">({logs.length} entradas)</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onClear}
            className="text-gray-400 hover:text-white px-3 py-1 text-sm rounded hover:bg-gray-700 transition-colors"
          >
            Limpiar
          </button>
          <button
            onClick={onToggle}
            className="text-gray-400 hover:text-white p-1 rounded hover:bg-gray-700 transition-colors"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Logs Content */}
      <div className="h-80 overflow-y-auto bg-black/50 font-mono text-sm">
        {logs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <Terminal className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No hay logs aún</p>
              <p className="text-xs">Los logs aparecerán aquí cuando ejecutes una acción</p>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-2">
            {logs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 group hover:bg-gray-800/50 rounded p-2 -m-2">
                <div className="flex-shrink-0 mt-0.5">
                  {getLogIcon(log.level)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span className={`text-xs font-medium uppercase ${getLogColor(log.level)}`}>
                      {log.level}
                    </span>
                  </div>
                  <p className="text-white mt-1">{log.message}</p>
                  {log.details && (
                    <details className="mt-2 text-gray-400 text-xs">
                      <summary className="cursor-pointer hover:text-white">Ver detalles</summary>
                      <pre className="mt-2 whitespace-pre-wrap bg-gray-800 p-2 rounded overflow-x-auto">
                        {log.details}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            ))}
            <div ref={logsEndRef} />
          </div>
        )}
      </div>
    </div>
  );
};

export default LogsPanel;