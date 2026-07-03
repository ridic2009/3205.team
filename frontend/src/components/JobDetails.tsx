import { formatDuration } from '../helpers/formatDuration';
import { useJobsStore } from '../store/jobsStore';
import { isFinalJobStatus } from '../types';
import { StatusBadge } from './StatusBadge';



export function JobDetails() {
  const activeJobId = useJobsStore((store) => store.activeJobId);
  const job = useJobsStore((store) => store.activeJob);
  const loading = useJobsStore((store) => store.activeJobLoading);
  const error = useJobsStore((store) => store.activeJobError);
  const cancelling = useJobsStore((store) => store.cancelling);
  const cancelActiveJob = useJobsStore((store) => store.cancelActiveJob);

  if (activeJobId === null) {
    return (
      <section className="card">
        <h2>Детали задания</h2>
        <p className="hint">
          Ничего нет
        </p>
      </section>
    );
  }

  if (!job) {
    return (
      <section className="card">
        <h2>Детали задания</h2>
        {loading && <p className="hint">Loading...</p>}
        {error && <p className="error">{error}</p>}
      </section>
    );
  }

  const processed = job.urls.filter(
    (u) => u.status !== 'pending' && u.status !== 'in_progress',
  ).length;
  const canCancel = !isFinalJobStatus(job.status);

  return (
    <section className="card">
      <div className="details-header">
        <h2>
          Задание <code>{job.id.slice(0, 8)}</code>
        </h2>
        <StatusBadge status={job.status} />
      </div>
      <p>
        Обработано {processed} из {job.urls.length}
      </p>
      <progress value={processed} max={job.urls.length} />
      {error && <p className="error">{error}</p>}
      {canCancel && (
        <button
          type="button"
          className="button--danger"
          onClick={() => void cancelActiveJob()}
          disabled={cancelling}
        >
          {cancelling ? 'Идёт отмена' : 'Отменить задание'}
        </button>
      )}
      <table className="url-table">
        <thead>
          <tr>
            <th>URL</th>
            <th>Статус</th>
            <th>HTTP</th>
            <th>Длительность</th>
            <th>Ошибка</th>
          </tr>
        </thead>
        <tbody>
          {job.urls.map((item, index) => (
            <tr key={index}>
              <td className="url-table__url">{item.url}</td>
              <td>
                <StatusBadge status={item.status} />
              </td>
              <td>{item.httpStatus ?? '—'}</td>
              <td>{formatDuration(item.durationMs)}</td>
              <td className="url-table__error">{item.error ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
