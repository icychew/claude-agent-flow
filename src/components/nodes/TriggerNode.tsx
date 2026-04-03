'use client';

import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { Play } from 'lucide-react';
import type { TriggerNodeData } from '@/lib/types';

type TriggerFlowNode = Node<TriggerNodeData, 'trigger'>;

export function TriggerNode({ data, selected }: NodeProps<TriggerFlowNode>) {
  return (
    <div
      className={`min-w-[180px] rounded-xl border-2 bg-white shadow-lg transition-all ${
        selected ? 'border-green-500 shadow-green-100' : 'border-gray-200'
      }`}
    >
      <div className="flex items-center gap-2 rounded-t-xl bg-green-50 px-3 py-2 border-b border-gray-100">
        <Play className="h-4 w-4 text-green-600" />
        <span className="text-sm font-semibold text-green-800">{data.label}</span>
      </div>
      <div className="px-3 py-2">
        <p className="text-xs text-gray-600 line-clamp-3">{data.message}</p>
      </div>
      <Handle type="source" position={Position.Right} className="!bg-green-400" />
    </div>
  );
}
