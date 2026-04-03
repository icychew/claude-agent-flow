import Anthropic from '@anthropic-ai/sdk';
import { WorkflowExecutionEvent } from './types';

interface NodePayload {
  id: string;
  type: string;
  data: Record<string, unknown>;
}

interface EdgePayload {
  source: string;
  target: string;
}

export interface WorkflowPayload {
  nodes: NodePayload[];
  edges: EdgePayload[];
}

function topologicalSort(nodes: NodePayload[], edges: EdgePayload[]): NodePayload[] {
  const inDegree: Record<string, number> = {};
  const adj: Record<string, string[]> = {};
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  for (const node of nodes) {
    inDegree[node.id] = 0;
    adj[node.id] = [];
  }
  for (const edge of edges) {
    if (adj[edge.source]) adj[edge.source].push(edge.target);
    if (edge.target in inDegree) inDegree[edge.target]++;
  }

  const queue: string[] = nodes
    .filter((n) => inDegree[n.id] === 0)
    .map((n) => n.id);
  const result: NodePayload[] = [];

  while (queue.length > 0) {
    const id = queue.shift()!;
    const node = nodeMap.get(id);
    if (node) result.push(node);
    for (const neighbor of adj[id] ?? []) {
      inDegree[neighbor]--;
      if (inDegree[neighbor] === 0) queue.push(neighbor);
    }
  }

  return result;
}

export async function* executeWorkflow(
  payload: WorkflowPayload,
  apiKey: string
): AsyncGenerator<WorkflowExecutionEvent> {
  const client = new Anthropic({ apiKey });
  const { nodes, edges } = payload;
  const sorted = topologicalSort(nodes, edges);
  const outputs: Record<string, string> = {};

  for (const node of sorted) {
    if (node.type === 'trigger') {
      outputs[node.id] = String(node.data.message ?? '');
      continue;
    }

    const upstreamIds = edges
      .filter((e) => e.target === node.id)
      .map((e) => e.source);
    const upstreamText = upstreamIds
      .map((id) => outputs[id] ?? '')
      .filter(Boolean)
      .join('\n\n---\n\n');

    if (node.type === 'output') {
      outputs[node.id] = upstreamText;
      yield { type: 'agent_start', nodeId: node.id, content: 'Collecting…' };
      yield { type: 'token', nodeId: node.id, content: upstreamText };
      yield { type: 'agent_done', nodeId: node.id };
      continue;
    }

    if (node.type === 'agent') {
      const userMessage = upstreamText || 'Begin.';
      yield { type: 'agent_start', nodeId: node.id };

      let fullResponse = '';
      try {
        const stream = client.messages.stream({
          model: String(node.data.model ?? 'claude-3-5-haiku-20241022'),
          max_tokens: 1024,
          system: String(node.data.systemPrompt ?? 'You are a helpful assistant.'),
          messages: [{ role: 'user', content: userMessage }],
          temperature: typeof node.data.temperature === 'number'
            ? node.data.temperature
            : 0.7,
        });

        for await (const chunk of stream) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta.type === 'text_delta'
          ) {
            fullResponse += chunk.delta.text;
            yield { type: 'token', nodeId: node.id, content: chunk.delta.text };
          }
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        yield { type: 'error', nodeId: node.id, error: message };
        return;
      }

      outputs[node.id] = fullResponse;
      yield { type: 'agent_done', nodeId: node.id };
    }
  }

  yield { type: 'workflow_done', nodeId: '' };
}
