// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAuditTrail } from './useAuditTrail';

describe('useAuditTrail Custom Hook', () => {
  it('should initialize with empty logs array', () => {
    const { result } = renderHook(() => useAuditTrail());
    expect(result.current.logs).toEqual([]);
  });

  it('should record a new log and prepend it to the logs array', () => {
    const { result } = renderHook(() => useAuditTrail());

    act(() => {
      result.current.recordLog('DELETE_CARD', 'alex.fernandes', 'CARD-123', { reason: 'Obsolete' });
    });

    expect(result.current.logs).toHaveLength(1);
    const log = result.current.logs[0];
    expect(log.action).toBe('DELETE_CARD');
    expect(log.user).toBe('alex.fernandes');
    expect(log.entityId).toBe('CARD-123');
    expect(log.details).toEqual({ reason: 'Obsolete' });
    expect(log.id).toBeDefined();
    expect(log.timestamp).toBeDefined();
  });
});
