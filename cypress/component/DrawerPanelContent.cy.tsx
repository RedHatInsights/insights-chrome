import React, { useEffect, useRef, useState } from 'react';
import { Provider as JotaiProvider, createStore } from 'jotai';
import { initialize, removeScalprum } from '@scalprum/core';
import { ScalprumProvider } from '@scalprum/react-core';

import DrawerPanel from '../../src/components/NotificationsDrawer/DrawerPanelContent';
import { drawerPanelContentAtom } from '../../src/state/atoms/drawerPanelContentAtom';

const Wrapper = ({ children }: { children: React.ReactNode }) => {
  const [isReady, setIsReady] = useState(false);
  const scalprum = useRef(
    initialize({
      appsConfig: {
        learningResources: {
          name: 'learningResources',
          manifestLocation: '/foo/bar.json',
        },
      },
    })
  );

  useEffect(() => {
    scalprum.current.exposedModules['learningResources#./HelpPanel'] = {
      default: () => <div data-testid="remote-content">Help panel</div>,
    };
    setIsReady(true);
    return () => removeScalprum();
  }, []);

  if (!isReady) {
    return null;
  }

  return <ScalprumProvider scalprum={scalprum.current}>{children}</ScalprumProvider>;
};

describe('DrawerPanelContent sizing', () => {
  it('makes the learningResources drawer wrapper fill the drawer panel', () => {
    const store = createStore();
    store.set(drawerPanelContentAtom, { scope: 'learningResources', module: './HelpPanel' });

    cy.mount(
      // Mirrors .pf-v6-c-drawer__panel: a column flex container with a definite height.
      <div style={{ height: 400, display: 'flex', flexDirection: 'column' }}>
        <JotaiProvider store={store}>
          <Wrapper>
            <DrawerPanel toggleDrawer={() => undefined} />
          </Wrapper>
        </JotaiProvider>
      </div>
    );

    cy.get('[data-testid="remote-content"]').should('be.visible');
    cy.get('.learningResources').should(($el) => {
      const el = $el[0];
      const styles = getComputedStyle(el);
      expect(styles.display).to.eq('flex');
      expect(styles.flexDirection).to.eq('column');
      expect(styles.minHeight).to.eq('0px');
      expect(el.getBoundingClientRect().height).to.eq(400);
    });
  });
});
