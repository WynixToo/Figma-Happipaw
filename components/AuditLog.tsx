import React from 'react';
import { AuditLog as AuditLogType } from '../types/asset';
import { FileText, Plus, Edit, Trash2, Calculator } from 'lucide-react';

interface AuditLogProps {
  logs: AuditLogType[];
}

export function AuditLog({ logs }: AuditLogProps) {
  const getActionIcon = (action: string) => {
    switch (action) {
      case 'asset_added':
        return <Plus className="w-5 h-5 text-[#E91E8C]" />;
      case 'asset_updated':
        return <Edit className="w-5 h-5 text-blue-600" />;
      case 'asset_disposed':
        return <Trash2 className="w-5 h-5 text-red-600" />;
      case 'depreciation_calculated':
        return <Calculator className="w-5 h-5 text-purple-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'asset_added':
        return 'bg-pink-50 border-pink-200';
      case 'asset_updated':
        return 'bg-blue-50 border-blue-200';
      case 'asset_disposed':
        return 'bg-red-50 border-red-200';
      case 'depreciation_calculated':
        return 'bg-purple-50 border-purple-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
        <FileText className="w-6 h-6 mr-2" />
        Audit Trail
      </h2>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {logs.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No audit logs available.</p>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className={`border rounded-lg p-4 ${getActionColor(log.action)}`}
            >
              <div className="flex items-start">
                <div className="mr-3 mt-0.5">{getActionIcon(log.action)}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-gray-900">
                      {log.action.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                    </p>
                    <span className="text-xs text-gray-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{log.details}</p>
                  {log.assetName && (
                    <p className="text-xs text-gray-600 mt-1">Asset: {log.assetName}</p>
                  )}
                  {log.previousValue !== undefined && log.newValue !== undefined && (
                    <p className="text-xs text-gray-600 mt-1">
                      Value changed: ${log.previousValue.toLocaleString()} → ${log.newValue.toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}