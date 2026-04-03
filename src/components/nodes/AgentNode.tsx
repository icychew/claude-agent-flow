'use client';

import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { Bot } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflow-store';
import type { AgentNodeData } from '@/lib/types';

type AgentFlowNode = Node<AgentNodeData, 'agent'>;

export function AgentNode({ id, data, selected }: NodeProps<AgentFlowNode>) {
  const output = useWorkflowStore((s) => s.outputs[id]);

  return (
    <div
      className={`min-w-[180px] rounded-xl border-2 bg-white shadow-lg transition-all ${
        selected ? 'border-blue-500 shadow-blue-100' : 'border-gray-200'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!bg-blue-400" />
      <div className="flex items-center gap-2 rounded-t-xl bg-blue-50 px-3 py-2 border-b border-gray-100">
        <Bot className="h-4 w-4 text-blue-600" />
        <span className="text-sm font-semibold text-blue-800 truncate max-w-[120px]">
          {data.label}
        </span>
      </div>
      <div className="px-3 py-2 space-y-1">
        <p className="text-xs text-gray-400 truncate">{data.model}</p>
        {output && (
          <p className="text-xs text-gray-700 line-clamp-2">
            {output.slice(0, 80)}{output.length > 80 ? '…' : ''}
          </p>
        )}
      </div>
      <Handle type="source" position={Position.Right} className="!bg-blue-400" />
    </div>
  );
}
