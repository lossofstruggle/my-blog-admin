import type { NextConfig } from "next";

// import removeImports from "next-remove-imports";


// const removeImports = require('next-remove-imports')();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['picsum.photos'],
  },
  /* config options here */
};

export default nextConfig;
// export default removeImports({})(nextConfig);


