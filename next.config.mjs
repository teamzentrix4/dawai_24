
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @type {import('next').NextConfig} */
const createNextConfig = (phase) => ({
  // Keep development chunks away from production build chunks. This prevents
  // missing-module errors when switching between `next dev` and `next build`.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  reactStrictMode: true,

  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
});

export default createNextConfig;
