# Tracing Test App - Vercel

This is a test application for tracing. Below, you'll find test steps to determine if your setup is working. Here's a quick outline of the features:

1. SvelteKit-emitted traces for:
   - `handle`
   - `sequence` (`sequence`ed `handle` functions will show up as children of each other and the root handle hook)
   - `load` (includes universal `load`s when they're run on the server)
   - Actions
   - Remote Functions, assuming you've activated their experimental flag
2. A new file, `tracing.server.{js|ts}` (configurable via `files.tracing.server`)
   - This file is guaranteed to be run prior to importing your application code\*, meaning it's a safe place to set up your instrumentation and exporters
   - \*It is guaranteed to run prior to importing your application code in ESM-compatible environments (Node, Vercel (non-edge), Netlify (non-edge), etc -- anything that supports top-level `await`. It must be supported by your adapter. What this means practically is that, for "partially" supported platforms, your tracing code will still run, but auto-instrumentations may or may not work. All Svelte-owned adapters are launching with at least partial support, but we'd like to receive input from platform experts on whether we can improve this before this feature's experimental flag is removed.
3. Context propagation via headers (so if you're calling SvelteKit from a third-party service that is also traced, your spans will connect!)

## Testing Your Adapter

**Important**: Run `git pull && pnpm i` prior to following any of these steps. SvelteKit and your SvelteKit Adapter are installed via pkg.pr.new, and may have been updated if I discovered bugs and needed to republish.

1. Set up OpenTelemetry trace collection in `src/tracing.server.ts`.
   - I can't provide more specific guidance here because it varies a lot between platforms.
2. Deploy to your production platform.
3. Visit the following routes:
   - `/`
   - `/remote`
   - `/one/two/three/four`
     - Click the buttons here

You should see a variety of traces depending on the route.

Please open a PR with your `src/tracing.server.ts` configuration for your platform!

## Testing in Dev

You don't need to do this, but if you're suspicious you're holding something wrong and just want to verify span emission and collection is working locally, you can follow these steps.

1. Run `pnpm dev`. This will start a local dev server.
2. Open the dev project (http://localhost:5173)
3. Run the following:
   ```sh
   docker run --rm --name jaeger \
    -p 16686:16686 \
    -p 4317:4317 \
    -p 4318:4318 \
    -p 5778:5778 \
    -p 9411:9411 \
    jaegertracing/jaeger:2.7.0
   ```
   if you're suspicious of this, it's just pulled from the Jaeger docs for getting started (https://www.jaegertracing.io/docs/2.7/getting-started/).
   It will launch Jaeger's web UI on http://localhost:16686 and start up processes on the standard collection ports to collect your exported spans.
4. Comment out everything in `src/tracing.server.ts`. Below that, paste this:

   ```ts
   import { NodeSDK } from '@opentelemetry/sdk-node';
   import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
   import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto';
   import { createAddHookMessageChannel } from 'import-in-the-middle';
   import { register } from 'module';

   const { registerOptions } = createAddHookMessageChannel();
   register('import-in-the-middle/hook.mjs', import.meta.url, registerOptions);

   const sdk = new NodeSDK({
   	serviceName: 'test-sveltekit-tracing',
   	traceExporter: new OTLPTraceExporter(),
   	instrumentations: [getNodeAutoInstrumentations()]
   });

   sdk.start();
   ```

   You'll have to install the missing packages, which can be done by running

   ```bash
   pnpm add -D @opentelemetry/sdk-node @opentelemetry/auto-instrumentations-node @opentelemetry/exporter-trace-otlp-proto import-in-the-middle
   ```

6. You should now be able to navigate around your dev server and view any traces emitted in the Jaeger UI.
