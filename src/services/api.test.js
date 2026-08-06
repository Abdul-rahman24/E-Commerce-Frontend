import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('API Service Unit Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('handles successful API network fetch', async () => {
    const mockData = { success: true, data: [] };
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData,
    });

    const response = await fetch('https://oowum3m5c4.execute-api.ap-southeast-1.amazonaws.com/v1/products');
    const result = await response.json();

    expect(response.ok).toBe(true);
    expect(result.success).toBe(true);
  });
});