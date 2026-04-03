'use client';

import { useCallback, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useWorkflowStore } from '@/store/workflow-store';
import { AgentNode } from './nodes/AgentNode';
import { TriggerNode } from './nodes/TriggerNode';
import { OutputNode } from './nodes/OutputNode';
import { NodeConfigPanel } from './panels/NodeConfigPanel';
import { OutputPanel } from './panels/OutputPanel';
import { Toolbar } from './Toolbar';
import { WorkflowExecutionEvent } from '@/lib/types';

const NODE_TYPES = {
  agent: AgentNode,
  trigger: TriggerNode,
  output: OutputNode,
};

export function WorkflowCanvas() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNode,
    setRunning,
    clearOutputs,
    appendOutput,
    isRunning,
  } = useWorkflowStore();

  const abortRef = useRef<(() => void) | null>(null);

  const handleRun = useCallback(async () => {
    clearOutputs();
    setRunning(true);

    const { nodes: currentNodes, edges: currentEdges } = useWorkflowStore.getState();

    let res: Response;
    try {
      res = await fetch('/api/workflow/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes: currentNodes, edges: currentEdges }),
      });
    } catch {
      setRunning(false);
      return;
    }

    if (!res.ok || !res.body) {
      setRunning(false);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    abortRef.current = () => {
      reader.cancel();
    };

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event: WorkflowExecutionEvent = JSON.parse(line.slice(6));
              appendOutput(event);
              if (event.type === 'workflow_done' || event.type === 'error') {
                setRunning(false);
                return;
              }
            } catch {
              // ignore malformed SSE lines
            }
          }
        }
      }
    } finally {
      setRunning(false);
    }
  }, [clearOutputs, setRunning, appendOutput]);

  const handleStop = useCallback(() => {
    abortRef.current?.();
    setRunning(false);
  }, [setRunning]);

  return (
    <div className="relative w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={NODE_TYPES}
        onNodeClick={(_, node) => setSelectedNode(node.id)}
        onPaneClick={() => setSelectedNode(null)}
        fitView
        className="bg-gray-50"
        defaultEdgeOptions={{ animated: true, style: { stroke: '#94a3b8', strokeWidth: 2 } }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#e2e8f0" />
        <Controls />
        <MiniMap
          nodeStrokeWidth={3}
          zoomable
          pannable
          nodeColor={(node) => {
            if (node.type === 'trigger') return '#86efac';
            if (node.type === 'agent') return '#93c5fd';
            return '#d8b4fe';
          }}
        />
      </ReactFlow>
      <Toolbar onRun={handleRun} onStop={handleStop} />
      <NodeConfigPanel />
      <OutputPanel />
    </div>
  );
}
