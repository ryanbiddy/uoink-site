import type { SummaryErrorCode } from "../shared/summary";

export class SummaryError extends Error {
  constructor(readonly code: SummaryErrorCode, message: string, readonly cause?: unknown) {
    super(message);
    this.name = "SummaryError";
  }
}

export function asSummaryError(error: unknown): SummaryError {
  return error instanceof SummaryError
    ? error
    : new SummaryError("server", "The summary could not be generated.", error);
}

export const ERROR_STATUS: Record<SummaryErrorCode, number> = {
  blocked: 502,
  no_captions: 422,
  too_long: 422,
  not_found: 404,
  rate_limited: 429,
  server: 502,
};
