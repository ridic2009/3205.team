import { REQUEST_TIMEOUT_MS } from "../const";


export function describeFetchError(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === 'TimeoutError') {
      return `Request timed out after ${REQUEST_TIMEOUT_MS} ms`;
    }
    const cause = (err as { cause?: unknown }).cause;
    if (cause instanceof Error && cause.message) {
      return cause.message;
    }
    return err.message || err.name;
  }
  return String(err);
}