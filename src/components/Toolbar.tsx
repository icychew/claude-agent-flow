'use client';

import { useWorkflowStore } from '@/store/workflow-store';
import { Bot, FileOutput, Play, Square, Zap } from 'lucide-react';

interface ToolbarProps {
  onRun: () => void;
  onStop: () => void;
}

export function Toolbar({ onRun, onStop }: ToolbarProps) {
  const { addAgentNode, addOutputNode, isRunning } = useWorkflowStore();

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-white border border-gray-200 rounded-2xl shadow-lg px-4 py-2.5">
      <Zap className="h-4 w-4 text-amber-500" />
      <span className="text-sm font-bold text-gray-800 mr-1">Claude Agent Flow</span>
      <div className="w-px h-5 bg-gray-200" />

      <button
        onClick={addAgentNode}
        disabled={isRunning}
        className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50 transition-colors"
      >
        <Bot className="h-3.5 w-3.5" />
        Add Agent
      </button>

      <button
        onClick={addOutputNode}
        disabled={isRunning}
        className="flex items-center gap-1.5 rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-700 hover:bg-purple-100 disabled:opacity-50 transition-colors"
      >
        <FileOutput className="h-3.5 w-3.5" />
        Add Output
      </button>

      <div className="w-px h-5 bg-gray-200" />

      {isRunning ? (
        <button
          onClick={onStop}
          className="flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-600 transition-colors"
        >
          <Square className="h-3.5 w-3.5" />
          Stop
        </button>
      ) : (
        <button
          onClick={onRun}
          className="flex items-center gap-1.5 rounded-lg bg-green-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-600 transition-colors"
        >
          <Play className="h-3.5 w-3.5" />
          Run Workflow
        </button>
      )}
    </div>
  );
}
