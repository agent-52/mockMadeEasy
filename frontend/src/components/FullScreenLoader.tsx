type FullScreenLoaderProps = {
  label: string;
};

export function FullScreenLoader({ label }: FullScreenLoaderProps) {
  return (
    <div className="full-screen-loader" role="status" aria-live="polite">
      <div className="full-screen-loader__content">
        <span className="loading-spinner" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  );
}
