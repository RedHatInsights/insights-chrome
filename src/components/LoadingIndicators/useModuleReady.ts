import { useEffect } from 'react';
import { useSetAtom } from 'jotai';
import { useLoadModule } from '@scalprum/react-core';

import { moduleLoadingAtom } from '../../state/atoms/moduleLoadingAtom';

const PAINT_DELAY_MS = 160;

/** Clears the global overlay once the module has painted (or failed). */
export const useModuleReady = (scope: string, module: string, enabled = true) => {
  const setLoading = useSetAtom(moduleLoadingAtom);
  const [loaded, loadError] = useLoadModule({ scope, module }, undefined);

  useEffect(() => {
    if (!enabled || !(loaded || loadError)) {
      return;
    }

    let timeout: ReturnType<typeof setTimeout>;
    let frameTwo = 0;
    const frame = requestAnimationFrame(() => {
      frameTwo = requestAnimationFrame(() => {
        timeout = setTimeout(() => setLoading(false), PAINT_DELAY_MS);
      });
    });

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(frameTwo);
      clearTimeout(timeout);
    };
  }, [enabled, loaded, loadError, setLoading]);
};

export default useModuleReady;
