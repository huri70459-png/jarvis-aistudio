import { describe, it, expect } from 'vitest';
import { dualLoopLangGraphEngine } from '../utils/dualLoopLangGraphEngine';

describe('DualLoopLangGraphEngine', () => {
  it('should process a fast reflex command quickly', async () => {
    const input = "mute"; // should trigger reflex
    const isReflex = dualLoopLangGraphEngine.isFastReactiveCandidate(input);
    expect(isReflex).toBe(true);

    await dualLoopLangGraphEngine.executePipeline(input);
    const telemetry = dualLoopLangGraphEngine.getTelemetry();
    expect(telemetry.loopType).toBe('FAST_REACTIVE');
  });

  it('should process a deliberative command', async () => {
    const input = "Send the Q3 report to Sarah"; // should NOT trigger reflex
    const isReflex = dualLoopLangGraphEngine.isFastReactiveCandidate(input);
    expect(isReflex).toBe(false);

    await dualLoopLangGraphEngine.executePipeline(input);
    const telemetry = dualLoopLangGraphEngine.getTelemetry();
    expect(telemetry.loopType).toBe('DELIBERATIVE_LANGGRAPH');
  });

  it('should return initial telemetry', () => {
    const telemetry = dualLoopLangGraphEngine.getTelemetry();
    expect(telemetry).toBeDefined();
    expect(telemetry.currentNode).toBeDefined();
  });
});


