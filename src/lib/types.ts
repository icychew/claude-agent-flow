export type NodeType = 'trigger' | 'agent' | 'output';

export type ClaudeModel =
  | 'claude-3-5-sonnet-20241022'
  | 'claude-3-5-haiku-20241022'
  | 'claude-3-opus-20240229'
  | 'claude-3-sonnet-20240229'
  | 'claude-3-haiku-20240307';

export interface AgentNodeData {
  label: string;
  model: ClaudeModel;
  systemPrompt: string;
  temperature: number;
  [key: string]: unknown;
}

export interface TriggerNodeData {
  label: string;
  message: string;
  [key: string]: unknown;
}

export interface OutputNodeData {
  label: string;
  [key: string]: unknown;
}

export interface WorkflowExecutionEvent {
  type: 'agent_start' | 'token' | 'agent_done' | 'workflow_done' | 'error';
  nodeId: string;
  content?: string;
  error?: string;
}
