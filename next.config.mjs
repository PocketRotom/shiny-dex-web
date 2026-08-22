/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "play.pokemonshowdown.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.pokemondb.net",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
