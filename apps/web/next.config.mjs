const nextConfig = {
  transpilePackages: ["@fulfillment/ui", "@fulfillment/config", "@fulfillment/types"],
  webpack: (config) => {
    config.externals = config.externals || [];
    config.externals.push({ canvas: "canvas" });

    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      canvas: false
    };

    return config;
  }
};

export default nextConfig;
