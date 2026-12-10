import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ActivityTimeline from '../components/ActivityTimeline.jsx';
import { apiRequest } from '../lib/api.js';
import { mergeActivityPages } from '../utils/activity.js';
import './TaskActivityPage.css';

const PAGE_SIZE = 20;

export default function TaskActivityPage() {
  const { projectId, taskId } = useParams();
  const [events, setEvents] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const loadPage = useCallback(async (requestedPage, { replace = false } = {}) => {
    if (!taskId) {
      setError('A task could not be identified.');
      setLoading(false);
      return;
    }

    if (requestedPage === 1) setLoading(true);
    else setLoadingMore(true);
    setError('');

    try {
      const query = new URLSearchParams({ page: String(requestedPage), limit: String(PAGE_SIZE) });
      const response = await apiRequest(`/tasks/${encodeURIComponent(taskId)}/activity?${query}`);
      const result = response?.data;
      const items = Array.isArray(result?.items) ? result.items : [];
      const pagination = result?.pagination || {};
      setEvents((current) => replace ? items : mergeActivityPages(current, items));
      setPage(requestedPage);
      setHasMore(Boolean(pagination.hasNextPage));
    } catch (requestError) {
      setError(requestError.message || 'Unable to load task activity. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [taskId]);

  useEffect(() => {
    setEvents([]);
    setPage(1);
    setHasMore(false);
    loadPage(1, { replace: true });
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (!loadingMore && !loading && hasMore) loadPage(page + 1);
  }, [hasMore, loadPage, loading, loadingMore, page]);

  return (
    <main className="activity-page">
      <nav className="activity-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">DevFlow</Link><span aria-hidden="true">/</span>
        <span>Project {projectId}</span><span aria-hidden="true">/</span><span>Task activity</span>
      </nav>
      <header className="activity-page__header">
        <div><p className="activity-eyebrow">TASK HISTORY</p><h1>Activity</h1>
          <p className="activity-page__intro">A chronological record of changes and conversations on this task.</p>
        </div>
      </header>
      <section className="activity-panel">
        <div className="activity-panel__heading"><h2>Recent activity</h2><span>Newest updates load first</span></div>
        <ActivityTimeline
          events={events}
          loading={loading}
          loadingMore={loadingMore}
          hasMore={hasMore}
          error={error}
          onLoadMore={loadMore}
          onRetry={() => loadPage(events.length ? page + 1 : 1, { replace: events.length === 0 })}
        />
      </section>
    </main>
  );
}
