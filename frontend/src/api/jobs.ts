import { request } from '../helpers/request';
import { JobDetails, JobSummary } from '../types';



export function createJob(urls: string[]): Promise<{ jobId: string }> {
  return request('/api/jobs', {
    method: 'POST',
    body: JSON.stringify({ urls }),
  });
}

export function fetchJobs(): Promise<JobSummary[]> {
  return request('/api/jobs');
}

export function fetchJobDetails(id: string): Promise<JobDetails> {
  return request(`/api/jobs/${id}`);
}

export function cancelJob(id: string): Promise<JobDetails> {
  return request(`/api/jobs/${id}`, { method: 'DELETE' });
}
