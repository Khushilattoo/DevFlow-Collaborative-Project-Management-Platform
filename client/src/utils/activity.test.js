import { describe, expect, it } from 'vitest';
import {
  compareActivityEvents,
  getActorName,
  getSafeSummary,
  mergeActivityPages,
} from './activity.js';

describe('activity utilities', () => {
  it('merges paginated events without duplicates and keeps chronological order', () => {
    const older = [{ id: 'a', createdAt: '2026-01-01T10:00:00Z' }];
    const newer = [
      { id: 'c', createdAt: '2026-01-03T10:00:00Z' },
      { id: 'b', createdAt: '2026-01-02T10:00:00Z' },
      { id: 'a', createdAt: '2026-01-01T10:00:00Z' },
    ];
    expect(mergeActivityPages(older, newer).map((event) => event.id)).toEqual(['a', 'b', 'c']);
    expect(compareActivityEvents(newer[0], newer[1])).toBeGreaterThan(0);
  });

  it('renders deleted and deactivated actors with a safe fallback', () => {
    expect(getActorName(null)).toBe('Former member');
    expect(getActorName({ name: 'Sam', isActive: false })).toBe('Former member');
    expect(getActorName({ name: 'Sam', isDeleted: true })).toBe('Former member');
    expect(getActorName({ displayName: 'Avery' })).toBe('Avery');
  });

  it('provides safe summaries for supported event variants', () => {
    expect(getSafeSummary({ type: 'task.created' })).toBe('Created the task');
    expect(getSafeSummary({ type: 'task.assigned', assignee: { name: 'Avery' } })).toBe('Assigned to Avery');
    expect(getSafeSummary({ type: 'task.assigned', assignee: { name: 'Avery', isActive: false } })).toBe('Updated the task assignment');
    expect(getSafeSummary({ type: 'task.status_changed', previousStatus: 'Todo', status: 'Done' })).toBe('Status changed from Todo to Done');
    expect(getSafeSummary({ type: 'comment.created', comment: { body: 'Looks good' } })).toBe('Looks good');
    expect(getSafeSummary({ type: 'task.updated', changedFields: ['title', 'internalToken', 'priority'] })).toBe('Updated title, priority');
    expect(getSafeSummary({ type: 'task.updated', changedFields: ['internalToken'] })).toBe('Updated task details');
  });
});
