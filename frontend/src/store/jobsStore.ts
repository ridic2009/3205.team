import { create } from 'zustand';
import * as api from '../api/jobs';
import { isFinalJobStatus, JobDetails, JobSummary } from '../types';

const POLL_INTERVAL_MS = 1500;

interface JobsState {
  jobs: JobSummary[];
  jobsLoading: boolean;
  jobsError: string | null;

  activeJobId: string | null;
  activeJob: JobDetails | null;
  activeJobLoading: boolean;
  activeJobError: string | null;

  creating: boolean;
  createError: string | null;
  cancelling: boolean;

  fetchJobs: () => Promise<void>;
  createJob: (urls: string[]) => Promise<boolean>;
  setActiveJob: (id: string | null) => void;
  cancelActiveJob: () => Promise<void>;
}

let pollTimer: ReturnType<typeof setInterval> | null = null;

function stopPolling(): void {
  if (pollTimer !== null) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

export const useJobsStore = create<JobsState>((set, get) => {
  const loadActiveJob = async (id: string): Promise<void> => {
    try {
      const details = await api.fetchJobDetails(id);
      if (get().activeJobId !== id) return;
      set({ activeJob: details, activeJobLoading: false, activeJobError: null });
      if (isFinalJobStatus(details.status)) {
        stopPolling();
        void get().fetchJobs();
      }
    } catch (err) {
      if (get().activeJobId !== id) return;
      set({
        activeJobLoading: false,
        activeJobError: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const startPolling = (id: string): void => {
    stopPolling();
    void loadActiveJob(id);
    pollTimer = setInterval(() => void loadActiveJob(id), POLL_INTERVAL_MS);
  };

  return {
    jobs: [],
    jobsLoading: false,
    jobsError: null,

    activeJobId: null,
    activeJob: null,
    activeJobLoading: false,
    activeJobError: null,

    creating: false,
    createError: null,
    cancelling: false,

    fetchJobs: async () => {
      set({ jobsLoading: true });
      try {
        const jobs = await api.fetchJobs();
        set({ jobs, jobsLoading: false, jobsError: null });
      } catch (err) {
        set({
          jobsLoading: false,
          jobsError: err instanceof Error ? err.message : String(err),
        });
      }
    },

    createJob: async (urls) => {
      set({ creating: true, createError: null });
      try {
        const { jobId } = await api.createJob(urls);
        set({ creating: false });
        get().setActiveJob(jobId);
        void get().fetchJobs();
        return true;
      } catch (err) {
        set({
          creating: false,
          createError: err instanceof Error ? err.message : String(err),
        });
        return false;
      }
    },

    setActiveJob: (id) => {
      if (id === get().activeJobId) return;
      stopPolling();
      set({
        activeJobId: id,
        activeJob: null,
        activeJobError: null,
        activeJobLoading: id !== null,
      });
      if (id !== null) {
        startPolling(id);
      }
    },

    cancelActiveJob: async () => {
      const id = get().activeJobId;
      if (id === null) return;
      set({ cancelling: true });
      try {
        const details = await api.cancelJob(id);
        if (get().activeJobId === id) {
          set({ activeJob: details, activeJobError: null });
          if (isFinalJobStatus(details.status)) {
            stopPolling();
          }
        }
        get().fetchJobs();
      } catch (err) {
        if (get().activeJobId === id) {
          set({
            activeJobError: err instanceof Error ? err.message : String(err),
          });
        }
      } finally {
        set({ cancelling: false });
      }
    },
  };
});
