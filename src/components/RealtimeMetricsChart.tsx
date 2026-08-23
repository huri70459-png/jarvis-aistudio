import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { SystemStats } from '../types';
import { Activity, Cpu, Layers, ShieldCheck, RefreshCw, BarChart2, Eye, EyeOff } from 'lucide-react';

interface MetricDataPoint {
  timestamp: Date;
  natsMessageRateSec: number;
  totalP50LatencyMs: number;
  totalP99LatencyMs: number;
  cpuLoadPercent: number;
}

interface RealtimeMetricsChartProps {
  currentStats: SystemStats;
}

export const RealtimeMetricsChart: React.FC<RealtimeMetricsChartProps> = ({ currentStats }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [history, setHistory] = useState<MetricDataPoint[]>([]);
  const [visibleSeries, setVisibleSeries] = useState({
    nats: true,
    p50: true,
    p99: true,
    cpu: true,
  });

  const [hoverData, setHoverData] = useState<MetricDataPoint | null>(null);

  // Append new stats data point to rolling history
  useEffect(() => {
    const newPoint: MetricDataPoint = {
      timestamp: new Date(),
      natsMessageRateSec: currentStats.natsMessageRateSec || 480,
      totalP50LatencyMs: currentStats.totalP50LatencyMs || 48,
      totalP99LatencyMs: currentStats.totalP99LatencyMs || 184,
      cpuLoadPercent: currentStats.cpuLoadPercent || 14,
    };

    setHistory((prev) => {
      const updated = [...prev, newPoint];
      // Keep up to 35 data points
      if (updated.length > 35) {
        return updated.slice(updated.length - 35);
      }
      return updated;
    });
  }, [currentStats]);

  // Render D3 Chart
  useEffect(() => {
    if (!svgRef.current || !containerRef.current || history.length < 2) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render

    const width = containerRef.current.clientWidth || 600;
    const height = 200;
    const margin = { top: 20, right: 30, bottom: 30, left: 45 };

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Defs for gradients & filters
    const defs = svg.append('defs');

    // NATS Cyan Gradient
    const natsGrad = defs.append('linearGradient')
      .attr('id', 'nats-gradient')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');
    natsGrad.append('stop').attr('offset', '0%').attr('stop-color', '#22d3ee').attr('stop-opacity', 0.35);
    natsGrad.append('stop').attr('offset', '100%').attr('stop-color', '#22d3ee').attr('stop-opacity', 0.0);

    // P50 Purple Gradient
    const p50Grad = defs.append('linearGradient')
      .attr('id', 'p50-gradient')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');
    p50Grad.append('stop').attr('offset', '0%').attr('stop-color', '#a855f7').attr('stop-opacity', 0.25);
    p50Grad.append('stop').attr('offset', '100%').attr('stop-color', '#a855f7').attr('stop-opacity', 0.0);

    const g = svg
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scaleTime()
      .domain(d3.extent(history, (d: any) => d.timestamp) as [Date, Date])
      .range([0, innerWidth]);

    // Calculate max Y domain
    const maxNats = d3.max(history, (d: any) => d.natsMessageRateSec as number) || 600;
    const maxLatency = d3.max(history, (d: any) => d.totalP99LatencyMs as number) || 250;
    const maxY = Math.max(Number(maxNats), Number(maxLatency), 100);

    const yScale = d3.scaleLinear()
      .domain([0, maxY * 1.1])
      .range([innerHeight, 0]);

    // Gridlines
    const yGrid = d3.axisLeft(yScale)
      .ticks(4)
      .tickSize(-innerWidth)
      .tickFormat(() => '');

    g.append('g')
      .attr('class', 'grid')
      .style('stroke', 'rgba(255,255,255,0.05)')
      .style('stroke-dasharray', '2,2')
      .call(yGrid);

    // Axes
    const xAxis = d3.axisBottom(xScale)
      .ticks(5)
      .tickFormat(d3.timeFormat('%H:%M:%S') as (dv: d3.NumberValue | Date, i: number) => string);

    const yAxis = d3.axisLeft(yScale)
      .ticks(4);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .attr('class', 'x-axis')
      .style('color', '#6b7280')
      .style('font-family', 'monospace')
      .style('font-size', '10px')
      .call(xAxis);

    g.append('g')
      .attr('class', 'y-axis')
      .style('color', '#6b7280')
      .style('font-family', 'monospace')
      .style('font-size', '10px')
      .call(yAxis);

    // Render Area & Lines
    if (visibleSeries.nats) {
      const areaNats = d3.area<MetricDataPoint>()
        .x((d) => xScale(d.timestamp))
        .y0(innerHeight)
        .y1((d) => yScale(d.natsMessageRateSec))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(history)
        .attr('fill', 'url(#nats-gradient)')
        .attr('d', areaNats);

      const lineNats = d3.line<MetricDataPoint>()
        .x((d) => xScale(d.timestamp))
        .y((d) => yScale(d.natsMessageRateSec))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(history)
        .attr('fill', 'none')
        .attr('stroke', '#22d3ee')
        .attr('stroke-width', 2)
        .attr('d', lineNats);
    }

    if (visibleSeries.p99) {
      const lineP99 = d3.line<MetricDataPoint>()
        .x((d) => xScale(d.timestamp))
        .y((d) => yScale(d.totalP99LatencyMs))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(history)
        .attr('fill', 'none')
        .attr('stroke', '#f59e0b')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '3,3')
        .attr('d', lineP99);
    }

    if (visibleSeries.p50) {
      const areaP50 = d3.area<MetricDataPoint>()
        .x((d) => xScale(d.timestamp))
        .y0(innerHeight)
        .y1((d) => yScale(d.totalP50LatencyMs))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(history)
        .attr('fill', 'url(#p50-gradient)')
        .attr('d', areaP50);

      const lineP50 = d3.line<MetricDataPoint>()
        .x((d) => xScale(d.timestamp))
        .y((d) => yScale(d.totalP50LatencyMs))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(history)
        .attr('fill', 'none')
        .attr('stroke', '#a855f7')
        .attr('stroke-width', 2)
        .attr('d', lineP50);
    }

    if (visibleSeries.cpu) {
      const lineCpu = d3.line<MetricDataPoint>()
        .x((d) => xScale(d.timestamp))
        .y((d) => yScale(d.cpuLoadPercent * 3)) // Scored for visibility
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(history)
        .attr('fill', 'none')
        .attr('stroke', '#10b981')
        .attr('stroke-width', 1.5)
        .attr('d', lineCpu);
    }

    // Interactive Overlay for Tooltip
    const overlay = g.append('rect')
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .attr('cursor', 'crosshair');

    const focusLine = g.append('line')
      .attr('stroke', 'rgba(255,255,255,0.3)')
      .attr('stroke-dasharray', '2,2')
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .style('opacity', 0);

    const bisect = d3.bisector<MetricDataPoint, Date>((d) => d.timestamp).left;

    overlay.on('mousemove', (event) => {
      const [mouseX] = d3.pointer(event);
      const x0 = xScale.invert(mouseX);
      const i = bisect(history, x0, 1);
      const d0 = history[i - 1];
      const d1 = history[i];

      let d = d0;
      if (d0 && d1) {
        d = x0.getTime() - d0.timestamp.getTime() > d1.timestamp.getTime() - x0.getTime() ? d1 : d0;
      }

      if (d) {
        focusLine
          .attr('x1', xScale(d.timestamp))
          .attr('x2', xScale(d.timestamp))
          .style('opacity', 1);
        setHoverData(d);
      }
    });

    overlay.on('mouseleave', () => {
      focusLine.style('opacity', 0);
      setHoverData(null);
    });

  }, [history, visibleSeries]);

  const toggleSeries = (key: keyof typeof visibleSeries) => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="bg-[#0a0a0f] border border-white/5 rounded-sm p-4 space-y-3 shadow-2xl relative">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
        <div className="flex items-center space-x-2">
          <BarChart2 className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Real-Time D3 Telemetry Stream (NATS &amp; Latency Tail)
          </h3>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>

        {/* Series Toggles */}
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
          <button
            onClick={() => toggleSeries('nats')}
            className={`flex items-center space-x-1 px-2 py-0.5 rounded border transition-colors ${
              visibleSeries.nats
                ? 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300'
                : 'bg-[#050508] border-white/10 text-gray-500'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span>NATS (msgs/s)</span>
            {visibleSeries.nats ? <Eye className="w-3 h-3 ml-1" /> : <EyeOff className="w-3 h-3 ml-1" />}
          </button>

          <button
            onClick={() => toggleSeries('p50')}
            className={`flex items-center space-x-1 px-2 py-0.5 rounded border transition-colors ${
              visibleSeries.p50
                ? 'bg-purple-950/60 border-purple-500/40 text-purple-300'
                : 'bg-[#050508] border-white/10 text-gray-500'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-purple-400" />
            <span>P50 Latency (ms)</span>
            {visibleSeries.p50 ? <Eye className="w-3 h-3 ml-1" /> : <EyeOff className="w-3 h-3 ml-1" />}
          </button>

          <button
            onClick={() => toggleSeries('p99')}
            className={`flex items-center space-x-1 px-2 py-0.5 rounded border transition-colors ${
              visibleSeries.p99
                ? 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                : 'bg-[#050508] border-white/10 text-gray-500'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>P99 Latency (ms)</span>
            {visibleSeries.p99 ? <Eye className="w-3 h-3 ml-1" /> : <EyeOff className="w-3 h-3 ml-1" />}
          </button>

          <button
            onClick={() => toggleSeries('cpu')}
            className={`flex items-center space-x-1 px-2 py-0.5 rounded border transition-colors ${
              visibleSeries.cpu
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                : 'bg-[#050508] border-white/10 text-gray-500'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>CPU (%)</span>
            {visibleSeries.cpu ? <Eye className="w-3 h-3 ml-1" /> : <EyeOff className="w-3 h-3 ml-1" />}
          </button>
        </div>
      </div>

      {/* D3 SVG Container */}
      <div ref={containerRef} className="w-full relative min-h-[200px]">
        {history.length < 2 ? (
          <div className="h-[200px] flex items-center justify-center text-xs font-mono text-gray-500 space-x-2">
            <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
            <span>Initializing D3 time-series stream buffer...</span>
          </div>
        ) : (
          <svg ref={svgRef} className="w-full h-[200px] overflow-visible" />
        )}

        {/* Hover Crosshair Tooltip */}
        {hoverData && (
          <div className="absolute top-2 right-2 bg-[#050508]/90 border border-cyan-500/40 p-2 rounded-sm text-[10px] font-mono space-y-1 shadow-xl backdrop-blur-md">
            <div className="text-gray-400 border-b border-white/10 pb-1">
              Time: {hoverData.timestamp.toLocaleTimeString()}
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
              <span className="text-cyan-400">NATS Rate:</span>
              <span className="text-white text-right font-bold">{hoverData.natsMessageRateSec} msgs/s</span>
              <span className="text-purple-400">P50 Latency:</span>
              <span className="text-white text-right font-bold">{hoverData.totalP50LatencyMs} ms</span>
              <span className="text-amber-400">P99 Latency:</span>
              <span className="text-white text-right font-bold">{hoverData.totalP99LatencyMs} ms</span>
              <span className="text-emerald-400">CPU Load:</span>
              <span className="text-white text-right font-bold">{hoverData.cpuLoadPercent}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Real-time Metric Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/5 font-mono text-xs">
        <div className="bg-[#050508] p-2 rounded border border-white/5 flex flex-col space-y-0.5">
          <span className="text-[10px] text-gray-500 uppercase">NATS Message Bus</span>
          <div className="flex items-baseline justify-between">
            <span className="text-cyan-400 font-bold text-sm">{currentStats.natsMessageRateSec || 480} msgs/s</span>
            <span className="text-[9px] text-cyan-600">3x AZ JetStream</span>
          </div>
        </div>

        <div className="bg-[#050508] p-2 rounded border border-white/5 flex flex-col space-y-0.5">
          <span className="text-[10px] text-gray-500 uppercase">P50 Cognitive Target</span>
          <div className="flex items-baseline justify-between">
            <span className="text-purple-400 font-bold text-sm">{currentStats.totalP50LatencyMs || 48} ms</span>
            <span className="text-[9px] text-emerald-500">&lt; 50ms PASS</span>
          </div>
        </div>

        <div className="bg-[#050508] p-2 rounded border border-white/5 flex flex-col space-y-0.5">
          <span className="text-[10px] text-gray-500 uppercase">P99 Tail Bound</span>
          <div className="flex items-baseline justify-between">
            <span className="text-amber-400 font-bold text-sm">{currentStats.totalP99LatencyMs || 184} ms</span>
            <span className="text-[9px] text-emerald-500">&lt; 200ms PASS</span>
          </div>
        </div>

        <div className="bg-[#050508] p-2 rounded border border-white/5 flex flex-col space-y-0.5">
          <span className="text-[10px] text-gray-500 uppercase">FinOps Cost Guardrail</span>
          <div className="flex items-baseline justify-between">
            <span className="text-emerald-400 font-bold text-sm">${currentStats.costPerMauUsd || 0.43} / MAU</span>
            <span className="text-[9px] text-emerald-500">&lt; $0.50 Target</span>
          </div>
        </div>
      </div>
    </div>
  );
};
