# Claude Agent Flow

A visual drag-and-drop multiagent workflow builder powered by the [Anthropic Claude API](https://www.anthropic.com/).

![Claude Agent Flow](https://img.shields.io/badge/Next.js-14-black?logo=next.js) ![React Flow](https://img.shields.io/badge/React_Flow-12-blue) ![Anthropic](https://img.shields.io/badge/Claude_API-powered-orange)

## Features

- 🎨 **Visual Canvas** — Drag-and-drop workflow builder with React Flow
- 🤖 **Agent Nodes** — Each node is a Claude agent with configurable model, system prompt, and temperature
- 🔗 **Message Routing** — Connect agents with edges; upstream output becomes downstream input
- 📡 **Streaming Output** — Real-time token streaming from all agents via SSE
- 🎛️ **Config Panel** — Sidebar editor for all node properties
- ▶️ **One-click Run** — Execute the full workflow with a single button

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/icychew/claude-agent-flow.git
cd claude-agent-flow
npm install
```

### 2. Set your API key

```bash
cp .env.local.example .env.local
# Edit .env.local and add your Anthropic API key
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Add agents** — Click _Add Agent_ in the toolbar to create a new agent node
2. **Connect nodes** — Drag from the right handle of one node to the left handle of another
3. **Configure** — Click any node to open the config panel (model, system prompt, temperature)
4. **Run** — Click _Run Workflow_; outputs stream in the bottom panel in real time

## Node Types

| Node | Color | Description |
|------|-------|-------------|
| **Input** | 🟢 Green | Entry point — holds the initial user message |
| **Agent** | 🔵 Blue | Claude agent — receives upstream output, responds via Claude API |
| **Output** | 🟣 Purple | Collects and displays final results |

## Architecture

```
Browser (React Flow)  →  POST /api/workflow/run  →  DAG Executor  →  Claude API
                     ←  SSE stream (tokens)      ←               ←
```

The backend builds a topological sort of the workflow graph, executes each agent node sequentially (passing upstream outputs as the user message), and streams tokens back via Server-Sent Events.

## Environment Variables

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key (required, server-side only — never exposed to the client) |
