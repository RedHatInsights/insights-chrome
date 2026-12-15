import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';

import { moduleLoadingAtom } from '../../state/atoms/moduleLoadingAtom';
import { gatewayErrorAtom } from '../../state/atoms/gatewayErrorAtom';
import PageLoadingOverlay from './PageLoadingOverlay';

/** Keep in sync with the overlay fade duration in the stylesheet. */
const FADE_MS = 320;

/**
 * Single overlay instance mounted at the chrome root, so the spinner animation
 * and the blur survive AppPlaceholder → layout → remote transitions.
 */
const GlobalLoadingOverlay = () => {
  const moduleLoading = useAtomValue(moduleLoadingAtom);
  const gatewayError = useAtomValue(gatewayErrorAtom);
  const loading = moduleLoading && !gatewayError;
  const [phase, setPhase] = useState<'visible' | 'fading' | 'hidden'>(loading ? 'visible' : 'hidden');

  useEffect(() => {
    if (loading) {
      setPhase('visible');
      return;
    }

    setPhase((current) => (current === 'visible' ? 'fading' : current));
    const timeout = setTimeout(() => setPhase('hidden'), FADE_MS + 60);
    return () => clearTimeout(timeout);
  }, [loading]);

  if (phase === 'hidden') {
    return null;
  }

  return <PageLoadingOverlay done={phase === 'fading'} />;
};

export default GlobalLoadingOverlay;
