import type { NextConfig } from 'next';

// تصدير ثابت على GitHub Pages هسه. من يصير عدنا سيرفر نشيل output وتشتغل نفس الصفحات على Node
const base = process.env.NEXT_PUBLIC_BASE ?? '/souq-hosh';

const config: NextConfig = {
  output: 'export',
  basePath: base,
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE: base },
};

export default config;
