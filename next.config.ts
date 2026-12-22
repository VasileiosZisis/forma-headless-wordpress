import type { NextConfig } from 'next';

const wordpress = new URL(process.env.WORDPRESS_URL ?? 'http://127.0.0.1:8086');

export default {
  images: {
    remotePatterns: [new URL('wp-content/uploads/**', wordpress.href.replace(/\/?$/, '/'))],
    dangerouslyAllowLocalIP: ['localhost', '127.0.0.1', '[::1]'].includes(wordpress.hostname),
  },
} satisfies NextConfig;
