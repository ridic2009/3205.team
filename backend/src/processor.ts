import { MAX_ARTIFICIAL_DELAY_MS, MAX_CONCURRENCY_PER_JOB, REQUEST_TIMEOUT_MS } from './const';
import { describeFetchError } from './helpers/describeFetchError';
import { sleep } from './helpers/sleep';
import { Job, UrlCheck } from './types';






export function startJobProcessing(job: Job): void {
  void processJob(job).catch((err) => {
    job.status = 'failed';
    console.error(`Job ${job.id} failed unexpectedly:`, err);
  });
}

async function processJob(job: Job): Promise<void> {
  if (job.status !== 'pending') return;
  job.status = 'in_progress';

  let nextIndex = 0;
  const worker = async (): Promise<void> => {
    while (job.status === 'in_progress') {
      const index = nextIndex++;
      if (index >= job.urls.length) return;
      await checkUrl(job.urls[index]);
    }
  };

  const workerCount = Math.min(MAX_CONCURRENCY_PER_JOB, job.urls.length);
  await Promise.all(Array.from({ length: workerCount }, worker));


  if (job.status !== 'in_progress') return;

  job.status = job.urls.every((u) => u.status === 'error')
    ? 'failed'
    : 'completed';
}

async function checkUrl(item: UrlCheck): Promise<void> {
  item.status = 'in_progress';
  const startedAt = Date.now();
  item.startedAt = new Date(startedAt).toISOString();

  let httpStatus: number | null = null;
  let error: string | null = null;
  try {
    const response = await fetch(item.url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    httpStatus = response.status;
    if (!response.ok) {
      error = `HTTP ${response.status} ${response.statusText}`.trim();
    }
  } catch (err) {
    error = describeFetchError(err);
  }


  await sleep(Math.random() * MAX_ARTIFICIAL_DELAY_MS);

  const finishedAt = Date.now();
  item.finishedAt = new Date(finishedAt).toISOString();
  item.durationMs = finishedAt - startedAt;
  item.httpStatus = httpStatus;
  item.error = error;
  item.status = error === null ? 'success' : 'error';
}


