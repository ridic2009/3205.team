import { FormEvent, useState } from 'react';
import { useJobsStore } from '../store/jobsStore';

export function JobForm() {
  const [text, setText] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const creating = useJobsStore((store) => store.creating);
  const createError = useJobsStore((store) => store.createError);
  const createJob = useJobsStore((store) => store.createJob);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const urls = text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== '');
    if (urls.length === 0) {
      setValidationError('Введите хотя бы один URL');
      return;
    }
    setValidationError(null);
    const ok = await createJob(urls);
    if (ok) {
      setText('');
    }
  };

  const error = validationError ?? createError;

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Новое задание</h2>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Введите url"
        rows={6}
        disabled={creating}
      />
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={creating}>
        {creating ? 'Отправка…' : 'Запустить проверку'}
      </button>
    </form>
  );
}
