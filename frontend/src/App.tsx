import { useEffect } from 'react';
import { JobDetails } from './components/JobDetails';
import { JobForm } from './components/JobForm';
import { JobList } from './components/JobList';
import { useJobsStore } from './store/jobsStore';

const JOBS_REFRESH_INTERVAL_MS = 5000;

export function App() {
  const fetchJobs = useJobsStore((store) => store.fetchJobs);

  useEffect(() => {
    void fetchJobs();
    const timer = setInterval(() => void fetchJobs(), JOBS_REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [fetchJobs]);

  return (
    <div className="layout">
      <header>
        <h1>Асинхронная проверка URL</h1>
      </header>
      <main className="layout__columns">
        <div className="layout__sidebar">
          <JobForm />
          <JobList />
        </div>
        <div className="layout__content">
          <JobDetails />
        </div>
      </main>
    </div>
  );
}
