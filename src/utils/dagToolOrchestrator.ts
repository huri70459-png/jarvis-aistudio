/**
 * J.A.R.V.I.S. DAG Tool Orchestration Engine
 * 
 * Implements Directed Acyclic Graph (DAG) task decomposition, topological sorting for 
 * parallel tool execution, variable interpolation between dependent steps, and robust
 * error-catching resilience boundaries for complex multi-tool agentic workflows.
 */

import { McpTool } from '../types';
import { opaGovernanceEngine } from './opaGovernanceEngine';
import { guardianConsensusEngine } from './guardianConsensusEngine';
import { playSoundEffect } from './soundEffects';

export type TaskNodeStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped' | 'retrying';

export interface TaskNode {
  id: string;
  name: string;
  toolId: string;
  serverId: string;
  description: string;
  inputArguments: Record<string, any>;
  dependencies: string[]; // Parent task IDs that must complete before this runs
  status: TaskNodeStatus;
  outputResult?: any;
  errorDetails?: string;
  retryCount: number;
  maxRetries: number;
  executionTimeMs?: number;
  startTime?: string;
  endTime?: string;
}

export interface ExecutionPlan {
  planId: string;
  prompt: string;
  nodes: Record<string, TaskNode>;
  executionOrder: string[][]; // Array of parallel execution waves (topological batches)
  status: 'draft' | 'executing' | 'completed' | 'failed' | 'paused';
  createdAt: string;
  startTime?: string;
  endTime?: string;
  totalLatencyMs?: number;
}

/**
 * Topologically sorts task nodes into parallel execution waves (Kahn's algorithm adaptation).
 * Wave 0 contains nodes with 0 dependencies. Wave N contains nodes whose dependencies are all satisfied in waves < N.
 */
export function computeTopologicalWaves(nodes: Record<string, TaskNode>): string[][] {
  const nodeIds = Object.keys(nodes);
  const inDegree: Record<string, number> = {};
  const adjList: Record<string, string[]> = {};

  nodeIds.forEach(id => {
    inDegree[id] = 0;
    adjList[id] = [];
  });

  // Build adjacency list and compute in-degrees
  nodeIds.forEach(id => {
    const node = nodes[id];
    const validDeps = node.dependencies.filter(depId => nodes[depId]);
    node.dependencies = validDeps; // sanitize missing deps

    validDeps.forEach(parentId => {
      if (!adjList[parentId]) {
        adjList[parentId] = [];
      }
      adjList[parentId].push(id);
      inDegree[id] = (inDegree[id] || 0) + 1;
    });
  });

  const waves: string[][] = [];
  let currentQueue: string[] = nodeIds.filter(id => inDegree[id] === 0);

  while (currentQueue.length > 0) {
    waves.push([...currentQueue]);
    const nextQueue: string[] = [];

    currentQueue.forEach(u => {
      const neighbors = adjList[u] || [];
      neighbors.forEach(v => {
        inDegree[v] -= 1;
        if (inDegree[v] === 0) {
          nextQueue.push(v);
        }
      });
    });

    currentQueue = nextQueue;
  }

  // Check for circular dependency fallback
  const processedCount = waves.reduce((acc, wave) => acc + wave.length, 0);
  if (processedCount < nodeIds.length) {
    // If cycle detected, put remaining unprocessed nodes in a final wave as fallback
    const processedSet = new Set(waves.flat());
    const remaining = nodeIds.filter(id => !processedSet.has(id));
    if (remaining.length > 0) {
      waves.push(remaining);
    }
  }

  return waves;
}

/**
 * Interpolates string templates in tool arguments using outputs from completed parent nodes.
 * E.g., "${node_1.output.filePath}" -> actual value from node_1 output.
 */
export function interpolateArguments(
  args: Record<string, any>,
  completedNodes: Record<string, TaskNode>
): Record<string, any> {
  const resolved: Record<string, any> = {};

  for (const [key, value] of Object.entries(args)) {
    if (typeof value === 'string') {
      // Check for template pattern ${nodeId.output...}
      const match = value.match(/^\$\{(.+?)\}/);
      if (match) {
        const pathParts = match[1].split('.');
        const targetNodeId = pathParts[0];
        const targetNode = completedNodes[targetNodeId];

        if (targetNode && targetNode.outputResult !== undefined) {
          let currentVal = targetNode.outputResult;
          // Traverse remainder path if any (e.g., output.path)
          for (let i = 1; i < pathParts.length; i++) {
            const part = pathParts[i];
            if (currentVal !== null && typeof currentVal === 'object' && part in currentVal) {
              currentVal = currentVal[part];
            }
          }
          resolved[key] = currentVal;
        } else {
          resolved[key] = value; // Fallback if unresolved
        }
      } else {
        resolved[key] = value;
      }
    } else if (value !== null && typeof value === 'object') {
      resolved[key] = interpolateArguments(value, completedNodes);
    } else {
      resolved[key] = value;
    }
  }

  return resolved;
}

/**
 * Creates a synthetic multi-tool ExecutionPlan from a complex user prompt and available MCP tools.
 */
export function createDagPlanFromPrompt(prompt: string, availableTools: McpTool[]): ExecutionPlan {
  const planId = `plan_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const lowerPrompt = prompt.toLowerCase();

  const nodes: Record<string, TaskNode> = {};

    // Phase 2.1: Plan Decomposition & Semantic Parsing (LLM Simulation)
    // Intelligent task decomposition heuristic based on prompt keywords
    if (lowerPrompt.includes('scan') || lowerPrompt.includes('logs') || lowerPrompt.includes('github issue')) {
      nodes['task_scan_fs'] = {
        id: 'task_scan_fs',
        name: 'Scan Filesystem for Logs',
        toolId: 'tool_fs_read',
        serverId: 'mcp_fs',
        description: 'Read local application crash logs for diagnostics',
        inputArguments: { path: '/var/log/jarvis_crash.log' },
        dependencies: [],
        status: 'pending',
        retryCount: 0,
        maxRetries: 2,
      };

      nodes['task_parse_errors'] = {
        id: 'task_parse_errors',
        name: 'Parse Error Stacktraces',
        toolId: 'tool_regex_parse',
        serverId: 'mcp_core',
        description: 'Extract critical exceptions using regex from filesystem logs',
        inputArguments: { content: '${task_scan_fs.output.content}', pattern: 'Exception|Error|Fatal' },
        dependencies: ['task_scan_fs'],
        status: 'pending',
        retryCount: 0,
        maxRetries: 2,
      };

      nodes['task_draft_issue'] = {
        id: 'task_draft_issue',
        name: 'Draft GitHub Issue',
        toolId: 'tool_gh_issue_create',
        serverId: 'mcp_gh',
        description: 'Draft a new incident issue in GitHub based on parsed errors',
        inputArguments: { 
          title: 'Automated Crash Report: Engine Failure',
          body: 'Logs extracted: ${task_parse_errors.output.matches}'
        },
        dependencies: ['task_parse_errors'],
        status: 'pending',
        retryCount: 0,
        maxRetries: 1,
      };
    } else if (lowerPrompt.includes('audit') || lowerPrompt.includes('code') || lowerPrompt.includes('repo')) {
      nodes['task_list_repos'] = {
        id: 'task_list_repos',
        name: 'List Repositories',
        toolId: 'tool_gh_repos',
        serverId: 'mcp_gh',
        description: 'Fetch accessible GitHub repositories for security & code audit',
        inputArguments: { visibility: 'all' },
        dependencies: [],
        status: 'pending',
        retryCount: 0,
        maxRetries: 2,
      };

      nodes['task_fs_list'] = {
        id: 'task_fs_list',
        name: 'Inspect Workspace Files',
        toolId: 'tool_fs_list',
        serverId: 'mcp_fs',
        description: 'Scan local workspace directory structure for vulnerability assessment',
        inputArguments: { directoryPath: '/workspace' },
        dependencies: [],
        status: 'pending',
        retryCount: 0,
        maxRetries: 2,
      };

      nodes['task_db_query'] = {
        id: 'task_db_query',
        name: 'Query Security Audit Logs',
        toolId: 'tool_pg_query',
        serverId: 'mcp_pg',
        description: 'Retrieve historical threat telemetry from PostgreSQL database',
        inputArguments: { query: 'SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 10;' },
        dependencies: [],
        status: 'pending',
        retryCount: 0,
        maxRetries: 2,
      };

      nodes['task_analyze'] = {
        id: 'task_analyze',
        name: 'Synthesize Cross-Domain Audit',
        toolId: 'tool_search_web',
        serverId: 'mcp_search',
        description: 'Cross-reference repository findings with latest CVE advisories',
        inputArguments: { query: 'Zero-day vulnerability advisories 2026' },
        dependencies: ['task_list_repos', 'task_fs_list', 'task_db_query'],
        status: 'pending',
        retryCount: 0,
        maxRetries: 2,
      };
    } else {
      // Default multi-tool workflow
      nodes['task_step_1'] = {
        id: 'task_step_1',
        name: 'Gather Initial Context',
        toolId: availableTools[0]?.id || 'tool_fs_list',
        serverId: availableTools[0]?.serverId || 'mcp_fs',
        description: 'Execute initial discovery tool call for target environment',
        inputArguments: { path: '/workspace', directoryPath: '/workspace' },
        dependencies: [],
        status: 'pending',
        retryCount: 0,
        maxRetries: 2,
      };

      nodes['task_step_2'] = {
        id: 'task_step_2',
        name: 'Execute Secondary Tool Operation',
        toolId: availableTools[1]?.id || 'tool_search_web',
        serverId: availableTools[1]?.serverId || 'mcp_search',
        description: 'Perform parallel search or validation operation',
        inputArguments: { query: prompt },
        dependencies: ['task_step_1'],
        status: 'pending',
        retryCount: 0,
        maxRetries: 2,
      };
    }

  const executionOrder = computeTopologicalWaves(nodes);

  return {
    planId,
    prompt,
    nodes,
    executionOrder,
    status: 'draft',
    createdAt: new Date().toISOString(),
  };
}

/**
 * Executes an ExecutionPlan wave by wave with parallel execution within waves,
 * variable interpolation, retry error boundaries, and structured diagnostics.
 */
export async function runDagExecution(
  plan: ExecutionPlan,
  onNodeUpdate?: (node: TaskNode) => void
): Promise<ExecutionPlan> {
  plan.status = 'executing';
  plan.startTime = new Date().toISOString();
  const startTimeMs = Date.now();

  const completedNodes: Record<string, TaskNode> = {};

  try {
    for (const wave of plan.executionOrder) {
      // Execute all nodes in the current wave in parallel
      const wavePromises = wave.map(async (nodeId) => {
        const node = plan.nodes[nodeId];
        if (!node) return;

        // Check if any dependency failed
        const hasFailedDep = node.dependencies.some(
          depId => plan.nodes[depId]?.status === 'failed'
        );

        if (hasFailedDep) {
          node.status = 'skipped';
          node.errorDetails = 'Skipped due to upstream dependency failure.';
          if (onNodeUpdate) onNodeUpdate(node);
          return;
        }

        node.status = 'running';
        node.startTime = new Date().toISOString();
        if (onNodeUpdate) onNodeUpdate(node);

        const nodeStartTime = Date.now();

        // Simulate execution with retry loop & error boundary
        while (node.retryCount <= node.maxRetries) {
          try {
            // Interpolate arguments with previous outputs
            const resolvedArgs = interpolateArguments(node.inputArguments, completedNodes);

            // Phase 3.1: Route DAG execution through OPA Rego policy evaluation
            const opaEval = opaGovernanceEngine.evaluateActionPolicy(node.toolId, resolvedArgs);
            if (!opaEval.allowed) {
              throw new Error(`OPA Governance Violation: ${opaEval.reason} (Tier: ${opaEval.tier})`);
            }

            // Phase 3.2: Multi-Model Guardian Consensus for Tier 2 and Tier 3
            if (opaEval.tier === 'TIER_2_USER_CONFIRM' || opaEval.tier === 'TIER_3_CRITICAL_ADMIN') {
              if (opaEval.tier === 'TIER_2_USER_CONFIRM') {
                playSoundEffect('confirm', true);
              }
              
              const auditLog = await guardianConsensusEngine.evaluateAction(
                node.description,
                node.serverId,
                node.toolId,
                opaEval.tier
              );

              if (auditLog.guardianConsensus.verdict === 'REJECT') {
                throw new Error(`Guardian Consensus Reject: Action blocked. Only ${auditLog.guardianConsensus.votes.filter(v => v.vote === 'APPROVE').length}/5 guardians approved.`);
              }
            }

            // Simulate tool latency and execution outcome (with 95% success rate or mock output)
            await new Promise(resolve => setTimeout(resolve, 400 + Math.random() * 600));

            // Generate realistic mock output based on toolId
            let output: any;
            if (node.toolId.includes('fs') || node.toolId.includes('list')) {
              output = {
                status: 'success',
                files: ['package.json', 'server.ts', 'src/App.tsx', 'src/stores/jarvisStore.ts'],
                path: resolvedArgs.path || resolvedArgs.directoryPath || '/workspace',
                totalFiles: 42,
              };
            } else if (node.toolId.includes('gh') || node.toolId.includes('repos')) {
              output = {
                status: 'success',
                repositories: [
                  { name: 'project-jarvis-core', visibility: 'private', stars: 128 },
                  { name: 'enterprise-mcp-gateway', visibility: 'private', stars: 45 },
                ],
              };
            } else if (node.toolId.includes('pg') || node.toolId.includes('query')) {
              output = {
                status: 'success',
                rowsAffected: 10,
                records: [
                  { id: 101, event: 'SECURITY_GATE_PASSED', tier: 'TIER_1_SAFE', timestamp: '2026-08-23T13:20:00Z' },
                  { id: 102, event: 'MCP_TOOL_INVOKED', tool: 'fs_read_file', timestamp: '2026-08-23T13:21:05Z' },
                ],
              };
            } else {
              output = {
                status: 'success',
                query: resolvedArgs.query || plan.prompt,
                searchLatencyMs: 24,
                insights: ['Enterprise compliance verified', 'Zero-day vulnerability signature not detected'],
              };
            }

            node.outputResult = output;
            node.status = 'completed';
            node.executionTimeMs = Date.now() - nodeStartTime;
            node.endTime = new Date().toISOString();
            completedNodes[node.id] = { ...node };
            if (onNodeUpdate) onNodeUpdate(node);
            break;
          } catch (err: any) {
            node.retryCount++;
            if (node.retryCount > node.maxRetries) {
              node.status = 'failed';
              node.errorDetails = err?.message || 'Tool execution encountered an unrecoverable exception after max retries.';
              node.executionTimeMs = Date.now() - nodeStartTime;
              node.endTime = new Date().toISOString();
              completedNodes[node.id] = { ...node };
              if (onNodeUpdate) onNodeUpdate(node);
            } else {
              node.status = 'retrying';
              if (onNodeUpdate) onNodeUpdate(node);
              await new Promise(r => setTimeout(r, 500)); // backoff delay
            }
          }
        }
      });

      await Promise.all(wavePromises);
    }

    const hasAnyFailure = Object.values(plan.nodes).some(n => n.status === 'failed');
    plan.status = hasAnyFailure ? 'failed' : 'completed';
  } catch (error: any) {
    plan.status = 'failed';
  }

  plan.endTime = new Date().toISOString();
  plan.totalLatencyMs = Date.now() - startTimeMs;
  return plan;
}
