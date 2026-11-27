import { useCallback, useEffect, useState } from 'react';
import { JOB_OPENINGS } from '../data/jobs';
import { fetchLiveJobOpenings, type LiveJobOpening } from '../lib/ldrBackend';

let cachedJobs: LiveJobOpening[] = JOB_OPENINGS;

export function useJobOpenings() {
  const [jobs, setJobs] = useState<LiveJobOpening[]>(cachedJobs);
  const [loading, setLoading] = useState(false);

  const refreshJobs = useCallback(async () => {
    setLoading(true);
    try {
      const merged = await fetchLiveJobOpenings();
      cachedJobs = merged;
      setJobs(merged);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshJobs();
  }, [refreshJobs]);

  return { jobs, loading, refreshJobs };
}
