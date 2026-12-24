import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "raey-portfolio",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-24",
    domains: ["raey.work", "www.raey.work"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({
        name: "raey-portfolio-cms",
        id: "1700e627-d6b6-4bf0-b6cb-1a993a9f0dfa",
      }),
      MEDIA: bindings.kv({ id: "a8c2773cc6aa478a928a1500596aa499" }),
      ADMIN_PASSWORD: bindings.secret(),
      SESSION_SECRET: bindings.secret(),
    },
  }),
});
