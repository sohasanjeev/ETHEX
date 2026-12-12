/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    outputFileTracingIncludes: {
      '/api/results/lookup': ['./data/**/*'],
      '/results/report/[rollNumber]': ['./data/**/*'],
      '/results/certificate/[rollNumber]': ['./data/**/*'],
    },
  },
};

export default nextConfig;
