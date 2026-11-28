interface StatusBannerProps {
  error?: string | null;
  message?: string | null;
}

export function StatusBanner({ error, message }: StatusBannerProps) {
  return (
    <>
      {error && (
        <div role="alert" className="banner banner-error">
          {error}
        </div>
      )}
      {message && (
        <div aria-live="polite" className="banner banner-success">
          {message}
        </div>
      )}
    </>
  );
}
