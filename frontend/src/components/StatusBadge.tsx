import { JobStatus, UrlStatus } from '../types';

const LABELS: Record<JobStatus | UrlStatus, string> = {
  pending: 'в очереди',
  in_progress: 'выполняется',
  completed: 'завершено',
  cancelled: 'отменено',
  failed: 'ошибка',
  success: 'успех',
  error: 'ошибка',
};

interface Props {
  status: JobStatus | UrlStatus;
}

export function StatusBadge({ status }: Props) {
  return <span className={`badge badge--${status}`}>{LABELS[status]}</span>;
}
