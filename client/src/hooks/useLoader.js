import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

// Runs an async loader, returns { data, error }, and reloads whenever any issue changes anywhere.
export default function useLoader(loader) {
  const version = useSelector((s) => s.issues.version);
  const [state, setState] = useState({ data: null, error: false });

  useEffect(() => {
    let cancelled = false;
    loader()
      .then((data) => { if (!cancelled) setState({ data, error: false }); })
      .catch(() => { if (!cancelled) setState({ data: null, error: true }); });
    return () => { cancelled = true; };
  }, [loader, version]);

  return state;
}


