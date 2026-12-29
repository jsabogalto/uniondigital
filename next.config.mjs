/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  /* La página de mantenimiento cambió de dirección: Google y los enlaces viejos llegan a la nueva. No la quites */
  async redirects() {
    return [{ source: "/reparacion-solidaria", destination: "/mantenimiento-de-computadores-a-domicilio", statusCode: 301 }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
