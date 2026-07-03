import { Router } from 'express';
import { startJobProcessing } from '../processor';
import { createJob, getJob, listJobs } from '../store';
import { MAX_URLS_PER_JOB } from '../const';

export const jobsRouter = Router();



function validateUrls(body: unknown): { urls: string[] } | { error: string } {
  if (typeof body !== 'object' || body === null || !('urls' in body)) {
    return { error: 'Тело запроса должно содержать поле "urls"' };
  }
  const { urls } = body as { urls: unknown };
  if (!Array.isArray(urls) || urls.length === 0) {
    return { error: '"urls" должен быть непустым массивом строк' };
  }
  if (urls.length > MAX_URLS_PER_JOB) {
    return { error: `Не более ${MAX_URLS_PER_JOB} URL в одном задании` };
  }
  const cleaned: string[] = [];
  for (const raw of urls) {
    if (typeof raw !== 'string' || raw.trim() === '') {
      return { error: 'Каждый элемент "urls" должен быть непустой строкой' };
    }
    const url = raw.trim();
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return { error: `Неправильный URL: "${url}"` };
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { error: `Поддерживаются только http/https url: "${url}"` };
    }
    cleaned.push(url);
  }
  return { urls: cleaned };
}


jobsRouter.post('/', (req, res) => {
  const result = validateUrls(req.body);
  if ('error' in result) {
    res.status(400).json({ error: result.error });
    return;
  }
  const job = createJob(result.urls);
  startJobProcessing(job);
  res.status(201).json({ jobId: job.id });
});


jobsRouter.get('/', (_req, res) => {
  res.json(listJobs());
});


jobsRouter.get('/:id', (req, res) => {
  const job = getJob(req.params.id);
  if (!job) {
    res.status(404).json({ error: 'Задание не найдено' });
    return;
  }
  res.json(job);
});


jobsRouter.delete('/:id', (req, res) => {
  const job = getJob(req.params.id);
  if (!job) {
    res.status(404).json({ error: 'Задание не найдено' });
    return;
  }
  if (job.status === 'pending' || job.status === 'in_progress') {
    job.status = 'cancelled';
    for (const url of job.urls) {
      if (url.status === 'pending') {
        url.status = 'cancelled';
      }
    }
  }
  res.json(job);
});
