import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i2iohbztj6.ufs.sh",
        pathname: "/f/**",
      },
    ],
  },
};

export default nextConfig;
