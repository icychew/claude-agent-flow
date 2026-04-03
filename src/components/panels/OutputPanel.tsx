'use client';

import { useWorkflowStore } from '@/store/workflow-store';
import { ChevronDown, ChevronUp, Terminal } from 'lucide-react';
import { useState } from 'react';

export function OutputPanel() {
  const { nodes, outputs, isRunning } = useWorkflowStore();
  const [collapsed, setCollapsed] = useState(false);

  const visibleNodes = nodes.filter(
    (n) => (n.type === 'agent' || n.type === 'output') && outputs[n.id]
  );

  if (visibleNodes.length === 0 && !isRunning) return null;

  return (
    <div
      className="absolute bottom-0 left-0 right-0 bg-gray-900 text-gray-100 border-t border-gray-700 z-10 transition-all"
      style={{ maxHeight: collapsed ? '42px' : '280px' }}
    >
      <div
        className="flex items-center justify-between px-4 py-2.5 cursor-pointer select-none border-b border-gray-700"
        onClick={() => setCollapsed((c) => !c)}
      >
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-green-400" />
          <span className="text-sm font-medium">Agent Outputs</span>
          {isRunning && (
            <span className="flex h-2 w-2 rounded-full bg-green-400 animate-pulse" />
          )}
        </div>
        {collapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </div>

      {!collapsed && (
        <div className="overflow-y-auto p-4 space-y-4" style={{ maxHeight: '238px' }}>
          {visibleNodes.map((node) => {
            const nodeData = node.data as Record<string, unknown>;
            const text = outputs[node.id] ?? '';
            return (
              <div key={node.id}>
                <p className="text-xs font-semibold text-gray-400 mb-1">
                  {String(nodeData.label ?? node.id)}
                </p>
                <pre className="text-xs text-green-300 whitespace-pre-wrap font-mono leading-relaxed">
                  {text}
                </pre>
              </div>
            );
          })}
          {visibleNodes.length === 0 && isRunning && (
            <p className="text-xs text-gray-500 animate-pulse">Executing workflow…</p>
          )}
        </div>
      )}
    </div>
  );
}
