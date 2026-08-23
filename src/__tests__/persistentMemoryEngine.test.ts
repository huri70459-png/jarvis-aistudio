import { describe, it, expect } from 'vitest';
import { persistentMemoryEngine } from '../utils/persistentMemoryEngine';

describe('PersistentMemoryEngine', () => {
  it('should initialize with stats', () => {
    const stats = persistentMemoryEngine.getMemoryStats();
    expect(stats).toBeDefined();
    expect(stats.totalEpisodicMemories).toBeGreaterThanOrEqual(0);
    expect(stats.totalProceduralSkills).toBeGreaterThanOrEqual(0);
  });

  it('should generate a semantic embedding vector', () => {
    const vector = persistentMemoryEngine.generateSemanticEmbedding("Test");
    expect(Array.isArray(vector)).toBe(true);
    expect(vector.length).toBe(16);
  });

  it('should perform vector search and return results', () => {
    const query = "report";
    const results = persistentMemoryEngine.searchMemories(query);
    expect(Array.isArray(results)).toBe(true);
    
    if (results.length > 0) {
      expect(results[0].similarityScore).toBeGreaterThanOrEqual(0);
      expect(results[0].similarityScore).toBeLessThanOrEqual(1);
    }
  });

  it('should allow consolidating a session memory', () => {
    const startCount = persistentMemoryEngine.getEpisodicMemories().length;
    persistentMemoryEngine.consolidateSessionMemory("Test ID", "Test Prompt", "Test Intent", "Summary", ["Action"], true);
    const endCount = persistentMemoryEngine.getEpisodicMemories().length;
    expect(endCount).toBe(startCount + 1);
  });
});

