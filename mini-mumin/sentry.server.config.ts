// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://948d8488c70be176bc50f72515041b17@o4508501492629504.ingest.de.sentry.io/4509329387552848",

  tracesSampleRate: 1,
  debug: false,
});
