import { TextLink } from '@/components/editorial';

export default function NotFound() {
  return <div className="frame status-page"><h1>Page not found.</h1><p>This page may have moved or been unpublished.</p><TextLink href="/">Back to home</TextLink></div>;
}
