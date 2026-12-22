'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="frame status-page"><h1>Content is unavailable.</h1><p>Please try again in a moment.</p><button className="button button-dark" onClick={reset}>Try again</button></div>;
}
