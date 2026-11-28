import { describe, expect, it } from 'vitest';
import { SESSION_TTL_MS, createSessionStore } from './sessions';

describe('session store', () => {
  it('returns a created session until it expires or is destroyed', () => {
    let now = 1_000;
    const store = createSessionStore(() => now);
    const session = store.create('pat-1');
    expect(store.get(session.id)?.userId).toBe('pat-1');
    now += SESSION_TTL_MS;
    expect(store.get(session.id)).toBeUndefined();
    const other = store.create('pat-2');
    store.destroy(other.id);
    expect(store.get(other.id)).toBeUndefined();
  });
});
