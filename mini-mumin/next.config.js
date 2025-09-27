/** @type {import('next').NextConfig} */
const nextConfig = {
    webpack: (config, { isServer }) => {
        if (!isServer) {
            config.resolve.fallback = {
                ...config.resolve.fallback,
                fs: false,
                net: false,
                tls: false,
                crypto: false,
                stream: false,
                path: false,
                os: false,
                process: false,
                zlib: false,
                http: false,
                https: false,
                buffer: false,
                util: false,
                url: false,
                assert: false,
                querystring: false,
                punycode: false,
                dns: false,
                dgram: false,
                child_process: false,
                cluster: false,
                module: false,
                readline: false,
                repl: false,
                string_decoder: false,
                sys: false,
                timers: false,
                tty: false,
                v8: false,
                vm: false,
                worker_threads: false,
                "node:process": false,
                "node:path": false,
                "node:os": false,
                "node:url": false,
                "node:buffer": false,
                "node:util": false,
                "node:stream": false,
                "node:fs": false,
                "node:net": false,
                "node:tls": false,
                "node:crypto": false,
                "node:zlib": false,
                "node:http": false,
                "node:https": false,
                "node:assert": false,
                "node:querystring": false,
                "node:punycode": false,
                "node:dns": false,
                "node:dgram": false,
                "node:child_process": false,
                "node:cluster": false,
                "node:module": false,
                "node:readline": false,
                "node:repl": false,
                "node:string_decoder": false,
                "node:sys": false,
                "node:timers": false,
                "node:tty": false,
                "node:v8": false,
                "node:vm": false,
                "node:worker_threads": false
            };
        }
        return config;
    },
    experimental: {
        serverActions: true,
    }
};

module.exports = nextConfig; 

// Injected content via Sentry wizard below

const { withSentryConfig } = require("@sentry/nextjs");

module.exports = withSentryConfig(
  module.exports,
  {
    // For all available options, see:
    // https://www.npmjs.com/package/@sentry/webpack-plugin#options

    org: "student-rmh",
    project: "minimumin-nextjs",

    // Only print logs for uploading source maps in CI
    silent: !process.env.CI,

    // For all available options, see:
    // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

    // Upload a larger set of source maps for prettier stack traces (increases build time)
    widenClientFileUpload: true,

    // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
    // This can increase your server load as well as your hosting bill.
    // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
    // side errors will fail.
    tunnelRoute: "/monitoring",

    // Automatically tree-shake Sentry logger statements to reduce bundle size
    disableLogger: true,

    // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
    // See the following for more information:
    // https://docs.sentry.io/product/crons/
    // https://vercel.com/docs/cron-jobs
    automaticVercelMonitors: true,
  }
);
