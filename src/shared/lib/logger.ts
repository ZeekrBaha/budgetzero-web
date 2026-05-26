import log from "loglevel";
import * as Sentry from "@sentry/react";

log.setLevel(import.meta.env.DEV ? "debug" : "warn");

// Forward errors to Sentry in addition to the console
const baseError = log.error.bind(log);
log.error = (msg: unknown, ...rest: unknown[]) => {
  baseError(msg, ...rest);
  if (msg instanceof Error) {
    Sentry.captureException(msg);
  } else {
    Sentry.captureMessage(String(msg), "error");
  }
};

export const logger = log;
