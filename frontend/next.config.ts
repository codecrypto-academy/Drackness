import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    // Excluir ipfs-http-client del bundling del servidor
    if (isServer) {
      config.externals = config.externals || [];
      config.externals.push('ipfs-http-client');
    }
    return config;
  },
};

export default nextConfig;
