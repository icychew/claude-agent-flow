'use client';

import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { FileOutput } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflow-store';
import type { OutputNodeData } from '@/lib/types';

type OutputFlowNode = Node<OutputNodeData, 'output'>;

export function OutputNode({ id, data, selected }: NodeProps<OutputFlowNode>) {
  const output = useWorkflowStore((s) => s.outputs[id]);

  return (
    <div
      className={`min-w-[180px] rounded-xl border-2 bg-white shadow-lg transition-all ${
        selected ? 'border-purple-500 shadow-purple-100' : 'border-gray-200'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!bg-purple-400" />
      <div className="flex items-center gap-2 rounded-t-xl bg-purple-50 px-3 py-2 border-b border-gray-100">
        <FileOutput className="h-4 w-4 text-purple-600" />
        <span className="text-sm font-semibold text-purple-800">{data.label}</span>
      </div>
      <div className="px-3 py-2 min-h-[40px]">
        {output ? (
          <p className="text-xs text-gray-700 line-clamp-3">
            {output.slice(0, 100)}{output.length > 100 ? '…' : ''}
          </p>
        ) : (
          <p className="text-xs text-gray-400 italic">Awaiting output…</p>
        )}
      </div>
    </div>
  );
}
