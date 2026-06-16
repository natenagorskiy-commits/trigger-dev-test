import { defineConfig } from "@trigger.dev/sdk/v3";

export default defineConfig({
  project: "proj_warmjndjxrhwzxqzpqfj",
  maxDuration: 60,
  logLevel: "log",
  retryWithExponentialBackoff: {
    minTimeoutInMs: 1000,
    maxTimeoutInMs: 60000,
    factor: 2,
    maxAttempts: 3,
  },
  instrumentations: [],
});
