import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ActivityTimeline from './ActivityTimeline.jsx';

describe('ActivityTimeline', () => {
  it('renders a chronological list of activity variants with safe actor fallbacks', () => {
    const { container } = render(
      <ActivityTimeline
        events={[
          { id: 'b', type: 'comment.created', createdAt: '2026-02-02T10:00:00Z', actor: null, comment: { body: 'A comment' } },
          { id: 'a', type: 'task.created', createdAt: '2026-02-01T10:00:00Z', actor: { name: 'Avery' } },
          { id: 'c', type: 'task.status_changed', createdAt: '2026-02-03T10:00:00Z', actor: { name: 'Sam', isActive: false }, previousStatus: 'Todo', status: 'Done' },
        ]}
      />,
    );

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('Avery');
    expect(items[1]).toHaveTextContent('Former member');
    expect(items[2]).toHaveTextContent('A comment');
    expect(screen.getByText('Status changed from Todo to Done')).toBeInTheDocument();
    expect(container.querySelector('time')).toHaveAttribute('aria-label');
  });

  it('shows loading, empty and error states', () => {
    const { rerender } = render(<ActivityTimeline events={[]} loading />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading task activity');

    rerender(<ActivityTimeline events={[]} />);
    expect(screen.getByText('No activity yet')).toBeInTheDocument();

    rerender(<ActivityTimeline events={[]} error="Unable to load" onRetry={() => {}} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('requests the next page when the load-more control is activated', () => {
    const onLoadMore = vi.fn();
    render(
      <ActivityTimeline
        events={[{ id: 'a', type: 'task.created', createdAt: '2026-02-01T10:00:00Z' }]}
        hasMore
        onLoadMore={onLoadMore}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Load older activity' }));
    expect(onLoadMore).toHaveBeenCalledOnce();
  });
});
