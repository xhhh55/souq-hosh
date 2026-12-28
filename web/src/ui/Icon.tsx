import paths from '@/data/icons.json';

export type IconName = keyof typeof paths;
export const Icon = ({ n }: { n: IconName }) => (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" d={paths[n]} />
  </svg>
);
