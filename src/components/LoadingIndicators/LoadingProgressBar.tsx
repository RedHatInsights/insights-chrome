import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAtomValue } from 'jotai';

import { moduleLoadingAtom } from '../../state/atoms/moduleLoadingAtom';
import './LoadingProgressBar.scss';

type Phase = 'idle' | 'running' | 'done';

const RUNNING_MS = 450;
const DONE_MS = 250;

/**
 * App-neutral navigation progress bar. Starts on route changes and completes
 * after a short budget instead of blanking the page behind a spinner.
 */
const LoadingProgressBar = () => {
  const { pathname } = useLocation();
  const [phase, setPhase] = useState<Phase>('idle');
  const firstRender = useRef(true);
  const appLoading = useAtomValue(moduleLoadingAtom);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    setPhase('running');
    const done = setTimeout(() => setPhase('done'), RUNNING_MS);
    const idle = setTimeout(() => setPhase('idle'), RUNNING_MS + DONE_MS);

    return () => {
      clearTimeout(done);
      clearTimeout(idle);
    };
  }, [pathname]);

  if (appLoading) {
    return null;
  }

  return (
    <div className={`chr-c-loading-progress chr-c-loading-progress--${phase}`} role="presentation" aria-hidden="true">
      <div className="chr-c-loading-progress__bar" />
    </div>
  );
};

export default LoadingProgressBar;
