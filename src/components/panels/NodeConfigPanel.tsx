'use client';

import { useWorkflowStore } from '@/store/workflow-store';
import { ClaudeModel } from '@/lib/types';
import { Trash2, X } from 'lucide-react';

const MODELS: ClaudeModel[] = [
  'claude-3-5-sonnet-20241022',
  'claude-3-5-haiku-20241022',
  'claude-3-opus-20240229',
  'claude-3-sonnet-20240229',
  'claude-3-haiku-20240307',
];

export function NodeConfigPanel() {
  const { nodes, selectedNodeId, setSelectedNode, updateNodeData, deleteNode } =
    useWorkflowStore();

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  if (!selectedNode) return null;

  const data = selectedNode.data as Record<string, unknown>;

  return (
    <aside className="absolute right-0 top-0 h-full w-72 bg-white border-l border-gray-200 shadow-xl z-10 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-800">Configure Node</h2>
        <button
          onClick={() => setSelectedNode(null)}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Label */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">Label</label>
          <input
            className="w-full rounded border border-gray-200 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={String(data.label ?? '')}
            onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
          />
        </div>

        {selectedNode.type === 'trigger' && (
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-600">Input Message</label>
            <textarea
              className="w-full rounded border border-gray-200 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 min-h-[100px] resize-y"
              value={String(data.message ?? '')}
              onChange={(e) => updateNodeData(selectedNode.id, { message: e.target.value })}
            />
          </div>
        )}

        {selectedNode.type === 'agent' && (
          <>
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-600">Model</label>
              <select
                className="w-full rounded border border-gray-200 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={String(data.model ?? 'claude-3-5-haiku-20241022')}
                onChange={(e) =>
                  updateNodeData(selectedNode.id, { model: e.target.value as ClaudeModel })
                }
              >
                {MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-600">System Prompt</label>
              <textarea
                className="w-full rounded border border-gray-200 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 min-h-[120px] resize-y"
                value={String(data.systemPrompt ?? '')}
                onChange={(e) =>
                  updateNodeData(selectedNode.id, { systemPrompt: e.target.value })
                }
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-600">
                Temperature: {Number(data.temperature ?? 0.7).toFixed(1)}
              </label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={Number(data.temperature ?? 0.7)}
                onChange={(e) =>
                  updateNodeData(selectedNode.id, { temperature: parseFloat(e.target.value) })
                }
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>Precise</span>
                <span>Creative</span>
              </div>
            </div>
          </>
        )}
      </div>

      {selectedNode.id !== 'trigger-1' && (
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={() => deleteNode(selectedNode.id)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            Delete Node
          </button>
        </div>
      )}
    </aside>
  );
}
