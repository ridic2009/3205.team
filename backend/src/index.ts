import cors from 'cors';
import express from 'express';
import { jobsRouter } from './routes/jobs';

const app = express();
const port = Number(process.env.PORT) || 4747;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api/jobs', jobsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: '404 Not Found' });
});

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера 500' });
  },
);

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
