/** @type {import('next').NextConfig} */
const nextConfig = {
  // Route handlers opt out of caching with `dynamic = "force-dynamic"`.
  cacheComponents: false,
  // Keep the tree clean: skip the generated AGENTS.md.
  agentRules: false,
};

export default nextConfig;
