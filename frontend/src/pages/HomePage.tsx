import { JobCatalog } from '../components/JobCatalog';
import { useAppStore } from '../store/useAppStore';

export function HomePage() {
  const language = useAppStore((state) => state.language);
  return <JobCatalog language={language} />;
}
