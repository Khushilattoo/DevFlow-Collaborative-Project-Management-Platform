import { useEffect, useMemo, useRef } from 'react';
import {
  compareActivityEvents,
  formatActivityDate,
  getActorName,
  getEventCopy,
  getSafeSummary,
} from '../utils/activity.js';
import './ActivityTimeline.css';

function ActivityEvent({ event }) {
  const copy = getEventCopy(event);
  const date = formatActivityDate(event.createdAt || event.timestamp);

  return (
    <li className="activity-event">
      <span className={`activity-marker activity-marker--${event.type?.replaceAll('.', '-') || 'default'}`} aria-hidden="true" />
      <article className="activity-event__content">
        <div className="activity-event__heading">
          <span className="activity-event__actor">{getActorName(event.actor)}</span>
          <span className="activity-event__action">{copy.verb}</span>
        </div>
        <p className="activity-event__summary">{getSafeSummary(event)}</p>
        <time className="activity-event__time" dateTime={event.createdAt || event.timestamp} aria-label={date.accessible}>
          {date.visible}
        </time>
      </article>
    </li>
  );
}

export default function ActivityTimeline({
  events,
  loading = false,
  loadingMore = false,
  hasMore = false,
  error = '',
  onLoadMore,
  onRetry,
}) {
  const loadMoreRef = useRef(null);
  const sortedEvents = useMemo(() => [...events].sort(compareActivityEvents), [events]);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasMore || loadingMore || loading || error || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) onLoadMore?.();
    }, { rootMargin: '160px' });

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading, error, onLoadMore]);

  if (loading && sortedEvents.length === 0) {
    return <div className="activity-state" role="status" aria-live="polite">Loading task activity…</div>;
  }

  if (error && sortedEvents.length === 0) {
    return (
      <div className="activity-state activity-state--error" role="alert">
        <p>{error}</p>
        <button className="activity-button" type="button" onClick={onRetry}>Try again</button>
      </div>
    );
  }

  if (sortedEvents.length === 0) {
    return <div className="activity-state"><strong>No activity yet</strong><p>Task updates and comments will appear here.</p></div>;
  }

  return (
    <section className="activity-timeline" aria-label="Task activity">
      {error && <div className="activity-inline-error" role="alert">{error} <button type="button" onClick={onRetry}>Retry</button></div>}
      <ol className="activity-list">
        {sortedEvents.map((event) => <ActivityEvent key={event.id} event={event} />)}
      </ol>
      <div ref={loadMoreRef} className="activity-load-more">
        {loadingMore && <span role="status">Loading older activity…</span>}
        {!loadingMore && hasMore && (
          <button className="activity-button" type="button" onClick={onLoadMore}>Load older activity</button>
        )}
        {!hasMore && <span className="activity-end">You’re all caught up.</span>}
      </div>
    </section>
  );
}
