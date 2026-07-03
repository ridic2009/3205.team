import { useJobsStore } from '../store/jobsStore';
import { StatusBadge } from './StatusBadge';

export function JobList() {
  const jobs = useJobsStore((store) => store.jobs);
  const jobsError = useJobsStore((store) => store.jobsError);
  const activeJobId = useJobsStore((store) => store.activeJobId);
  const setActiveJob = useJobsStore((store) => store.setActiveJob);

  return (
    <section className="card">

      <h1>
        Задания
      </h1>

      {jobsError && <p className="error">{jobsError}</p>}
      {jobs.length === 0 && !jobsError && (
        <p className="hint">Заданий нет.</p>
      )}

      <ul className="job-list">
        {jobs.map((job) => (
          <li key={job.id}>
            <button
              type="button"
              className={`job-list__item${
                job.id === activeJobId ? ' job-list__item--active' : ''
              }`}
              onClick={() => setActiveJob(job.id)}
            >
              <div className="job-list__row">
                <code className="job-list__id">{job.id.slice(0, 8)}</code>
                <StatusBadge status={job.status} />
              </div>
              <div className="job-list__row hint">
                <span>{new Date(job.createdAt).toLocaleString('ru-RU')}</span>
                <span>
                  {job.urlCount} URL "{">"}" Успех {job.stats.success} | Ошибка{' '}
                  {job.stats.error}
                </span>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
