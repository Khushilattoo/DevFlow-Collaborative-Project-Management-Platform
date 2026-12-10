import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterTaskActivities,
  formatActivityDate,
  getActivitySummary,
  getActorName,
  hasMoreActivityPages,
  sortActivities,
} from './activityTimeline.utils.js';

test('sorts events newest first and uses id as a stable tie breaker', () => {
  const events = [
    { id: 'a', createdAt: '2026-12-10T10:00:00.000Z' },
    { id: 'c', createdAt: '2026-12-10T11:00:00.000Z' },
    { id: 'b', createdAt: '2026-12-10T10:00:00.000Z' },
  ];
  assert.deepEqual(sortActivities(events).map((event) => event.id), ['c', 'b', 'a']);
});

test('filters the project feed to the requested task only', () => {
  const events = [
    { id: '1', entityType: 'TASK', entityId: 'task-1' },
    { id: '2', entityType: 'TASK', entityId: 'task-2' },
    { id: '3', entityType: 'PROJECT', entityId: 'task-1' },
  ];
  assert.deepEqual(filterTaskActivities(events, 'task-1').map((event) => event.id), ['1']);
});

test('determines whether another activity page is available', () => {
  assert.equal(hasMoreActivityPages({ totalPages: 3 }, 2), true);
  assert.equal(hasMoreActivityPages({ totalPages: 3 }, 3), false);
});

test('renders known task event variants using safe summaries', () => {
  assert.equal(getActivitySummary({ action: 'TASK_CREATED' }), 'created this task');
  assert.equal(getActivitySummary({ action: 'TASK_UPDATED' }), 'updated this task');
  assert.equal(getActivitySummary({ action: 'TASK_ASSIGNED' }), 'changed the task assignment');
  assert.equal(
    getActivitySummary({
      action: 'TASK_STATUS_CHANGED',
      metadata: { oldStatus: 'TODO', newStatus: 'DONE', internalSecret: 'hidden' },
    }),
    'changed status from TODO to DONE',
  );
  assert.equal(
    getActivitySummary({
      action: 'TASK_COMMENTED',
      metadata: { commentPreview: 'Looks good', privateToken: 'hidden' },
    }),
    'commented: “Looks good”',
  );
});

test('renders deleted and deactivated actors safely', () => {
  assert.equal(getActorName(null), 'Former or unavailable member');
  assert.equal(getActorName({ name: '  ' }), 'Former or unavailable member');
  assert.equal(getActorName({ name: 'Former user', isActive: false }), 'Former or unavailable member');
  assert.equal(getActorName({ name: 'Former user', deletedAt: '2026-12-01' }), 'Former or unavailable member');
  assert.equal(getActorName({ name: 'Asha', isActive: true }), 'Asha');
});

test('formats valid timestamps locally and handles invalid values', () => {
  assert.equal(formatActivityDate('not-a-date').label, 'Date unavailable');
  assert.equal(
    formatActivityDate('2026-12-10T10:00:00.000Z').dateTime,
    '2026-12-10T10:00:00.000Z',
  );
});
