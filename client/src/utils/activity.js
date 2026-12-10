const EVENT_COPY = {
  'task.created': { verb: 'created this task', label: 'Task created' },
  'task.updated': { verb: 'updated this task', label: 'Task updated' },
  'task.assigned': { verb: 'changed the assignee', label: 'Assignee changed' },
  'comment.created': { verb: 'commented on this task', label: 'Comment added' },
  'task.status_changed': { verb: 'changed the status', label: 'Status changed' },
};

const SAFE_UPDATE_FIELDS = new Set(['title', 'description', 'dueDate', 'priority']);

export function getEventCopy(event) {
  return EVENT_COPY[event?.type] || { verb: 'updated this task', label: 'Activity' };
}

export function getActorName(actor) {
  if (!actor || actor.isDeleted || actor.isActive === false || actor.deactivatedAt) {
    return 'Former member';
  }
  return actor.displayName || actor.name || 'A team member';
}

export function getSafeSummary(event) {
  switch (event?.type) {
    case 'task.created':
      return 'Created the task';
    case 'task.assigned': {
      const assignee = event.assignee;
      const name = assignee && !assignee.isDeleted && assignee.isActive !== false
        ? (assignee.displayName || assignee.name)
        : null;
      return name ? `Assigned to ${name}` : 'Updated the task assignment';
    }
    case 'task.status_changed': {
      const previous = typeof event.previousStatus === 'string' ? event.previousStatus : null;
      const next = typeof event.status === 'string' ? event.status : null;
      return previous && next ? `Status changed from ${previous} to ${next}` : 'Updated the task status';
    }
    case 'comment.created': {
      const comment = typeof event.comment?.body === 'string' ? event.comment.body.trim() : '';
      if (!comment) return 'Added a comment';
      return comment.length > 180 ? `${comment.slice(0, 177)}…` : comment;
    }
    case 'task.updated': {
      const fields = Array.isArray(event.changedFields)
        ? event.changedFields.filter((field) => SAFE_UPDATE_FIELDS.has(field))
        : [];
      return fields.length ? `Updated ${fields.join(', ')}` : 'Updated task details';
    }
    default:
      return 'Updated this task';
  }
}

export function compareActivityEvents(a, b) {
  const timeA = Date.parse(a?.createdAt || a?.timestamp || '') || 0;
  const timeB = Date.parse(b?.createdAt || b?.timestamp || '') || 0;
  if (timeA !== timeB) return timeA - timeB;
  return String(a?.id || '').localeCompare(String(b?.id || ''));
}

export function mergeActivityPages(existing, incoming) {
  const events = new Map();
  [...existing, ...incoming].forEach((event) => {
    if (event && event.id !== undefined && event.id !== null) events.set(String(event.id), event);
  });
  return [...events.values()].sort(compareActivityEvents);
}

export function formatActivityDate(value, locale) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { visible: 'Date unavailable', accessible: 'Date unavailable' };
  return {
    visible: new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date),
    accessible: new Intl.DateTimeFormat(locale, {
      dateStyle: 'full',
      timeStyle: 'long',
    }).format(date),
  };
}
