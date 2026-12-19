export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const box =
    size === 'lg'
      ? 'w-20 h-20 rounded-xl shadow-md'
      : size === 'sm'
      ? 'w-8 h-8 rounded-md'
      : 'w-10 h-10 rounded-lg';
  const svgSize = size === 'lg' ? 44 : size === 'sm' ? 20 : 24;

  return (
    <div
      className={`${box} bg-light-primary dark:bg-dark-primary flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      <svg width={svgSize} height={svgSize} viewBox="0 0 44 44" fill="none">
        <path
          d="M12 10H27C31.4183 10 35 13.5817 35 18C35 22.4183 31.4183 26 27 26H18V34"
          stroke="currentColor"
          className="text-light-on-primary dark:text-dark-on-primary"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 17H28"
          stroke="currentColor"
          className="text-light-on-primary-container dark:text-dark-on-primary-container"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle
          cx="31"
          cy="31"
          r="4"
          fill="currentColor"
          className="text-light-on-primary-container dark:text-dark-on-primary-container"
        />
      </svg>
    </div>
  );
}
