import React from 'react';
import { motion } from 'motion/react';
import { AgentSwarmTelemetry } from '../types';

interface AgentRoutingGraphProps {
  telemetry: AgentSwarmTelemetry;
}

export const AgentRoutingGraph: React.FC<AgentRoutingGraphProps> = ({ telemetry }) => {
  const isThinking = telemetry.status === 'ORCHESTRATING' || telemetry.status === 'CONSOLIDATING';
  const nodes = telemetry.activeAgents;

  if (nodes.length === 0) return null;

  // Simple layout: Master node in center top, workers below it.
  const nodeRadius = 6;
  const cx = 200;
  const cy = 30;

  return (
    <div className="relative w-full h-40 bg-[#05080f] rounded-lg border border-cyan-500/20 overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-[#05080f] to-[#05080f] pointer-events-none" />
      <svg className="w-full h-full" viewBox="0 0 400 160">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Master Node */}
        <motion.circle
          cx={cx}
          cy={cy}
          r={nodeRadius + 2}
          fill="#38bdf8"
          filter="url(#glow)"
          animate={{
            scale: isThinking ? [1, 1.3, 1] : 1,
            opacity: isThinking ? [0.8, 1, 0.8] : 0.5,
          }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <text x={cx} y={cy - 15} fill="#38bdf8" fontSize="9" textAnchor="middle" className="font-mono">
          ORCHESTRATOR
        </text>

        {/* Worker Nodes and Edges */}
        {nodes.map((agent, i) => {
          const total = nodes.length;
          const spacing = 300 / (total + 1);
          const x = 50 + spacing * (i + 1);
          const y = 120;

          // Status colors
          let color = '#9ca3af'; // IDLE
          if (agent.status === 'THINKING') color = '#38bdf8'; // cyan-400
          else if (agent.status === 'EXECUTING') color = '#818cf8'; // indigo-400
          else if (agent.status === 'COMPLETED') color = '#34d399'; // emerald-400
          else if (agent.status === 'ERROR') color = '#f87171'; // red-400

          return (
            <g key={agent.id}>
              {/* Edge */}
              <motion.path
                d={`M ${cx} ${cy + nodeRadius} C ${cx} ${(cy + y) / 2}, ${x} ${(cy + y) / 2}, ${x} ${y - nodeRadius}`}
                fill="none"
                stroke={color}
                strokeWidth="1.5"
                opacity={0.3}
              />
              {/* Data pulse on edge if thinking/executing */}
              {(agent.status === 'THINKING' || agent.status === 'EXECUTING') && (
                <motion.circle
                  r="3"
                  fill={color}
                  filter="url(#glow)"
                  animate={{
                    offsetDistance: ['0%', '100%']
                  }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    ease: 'linear'
                  }}
                  style={{
                    offsetPath: `path('M ${cx} ${cy + nodeRadius} C ${cx} ${(cy + y) / 2}, ${x} ${(cy + y) / 2}, ${x} ${y - nodeRadius}')`
                  }}
                />
              )}

              {/* Node */}
              <motion.circle
                cx={x}
                cy={y}
                r={nodeRadius}
                fill={color}
                filter="url(#glow)"
                animate={{
                  scale: (agent.status === 'THINKING' || agent.status === 'EXECUTING') ? [1, 1.4, 1] : 1,
                  opacity: (agent.status === 'THINKING' || agent.status === 'EXECUTING') ? [0.7, 1, 0.7] : 0.6,
                }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
              />
              
              {/* Role Label */}
              <text x={x} y={y + 15} fill={color} fontSize="8" textAnchor="middle" className="font-mono truncate max-w-[50px]">
                {agent.role}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
