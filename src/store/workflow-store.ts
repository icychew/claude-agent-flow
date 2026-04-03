import { create } from 'zustand';
import {
  Node,
  Edge,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
  Connection,
} from '@xyflow/react';
import { AgentNodeData, TriggerNodeData, OutputNodeData, WorkflowExecutionEvent } from '@/lib/types';

export type AppNode =
  | Node<TriggerNodeData, 'trigger'>
  | Node<AgentNodeData, 'agent'>
  | Node<OutputNodeData, 'output'>;

interface WorkflowState {
  nodes: AppNode[];
  edges: Edge[];
  selectedNodeId: string | null;
  isRunning: boolean;
  outputs: Record<string, string>;

  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addAgentNode: () => void;
  addOutputNode: () => void;
  updateNodeData: (id: string, data: Partial<AgentNodeData & TriggerNodeData & OutputNodeData>) => void;
  deleteNode: (id: string) => void;
  setSelectedNode: (id: string | null) => void;
  setRunning: (running: boolean) => void;
  clearOutputs: () => void;
  appendOutput: (event: WorkflowExecutionEvent) => void;
}

const INITIAL_NODES: AppNode[] = [
  {
    id: 'trigger-1',
    type: 'trigger',
    position: { x: 80, y: 220 },
    data: { label: 'Input', message: 'Write a short poem about AI.' },
  },
];

export const useWorkflowStore = create<WorkflowState>((set) => ({
  nodes: INITIAL_NODES,
  edges: [],
  selectedNodeId: null,
  isRunning: false,
  outputs: {},

  onNodesChange: (changes) =>
    set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) as AppNode[] })),

  onEdgesChange: (changes) =>
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges) })),

  onConnect: (connection) =>
    set((s) => ({ edges: addEdge(connection, s.edges) })),

  addAgentNode: () => {
    const id = `agent-${Date.now()}`;
    const node: AppNode = {
      id,
      type: 'agent',
      position: { x: 380 + Math.random() * 80, y: 180 + Math.random() * 160 },
      data: {
        label: 'Agent',
        model: 'claude-3-5-haiku-20241022',
        systemPrompt: 'You are a helpful assistant.',
        temperature: 0.7,
      },
    };
    set((s) => ({ nodes: [...s.nodes, node] }));
  },

  addOutputNode: () => {
    const id = `output-${Date.now()}`;
    const node: AppNode = {
      id,
      type: 'output',
      position: { x: 680 + Math.random() * 80, y: 180 + Math.random() * 160 },
      data: { label: 'Output' },
    };
    set((s) => ({ nodes: [...s.nodes, node] }));
  },

  updateNodeData: (id, data) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } as AgentNodeData & TriggerNodeData & OutputNodeData } : n
      ),
    })),

  deleteNode: (id) =>
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== id),
      edges: s.edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: s.selectedNodeId === id ? null : s.selectedNodeId,
    })),

  setSelectedNode: (id) => set({ selectedNodeId: id }),
  setRunning: (running) => set({ isRunning: running }),
  clearOutputs: () => set({ outputs: {} }),

  appendOutput: (event) =>
    set((s) => {
      if (event.type === 'token' && event.content) {
        return {
          outputs: {
            ...s.outputs,
            [event.nodeId]: (s.outputs[event.nodeId] ?? '') + event.content,
          },
        };
      }
      return {};
    }),
}));
