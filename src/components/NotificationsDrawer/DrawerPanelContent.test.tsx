import React from 'react';
import { act, fireEvent, render } from '@testing-library/react';
import { Provider, createStore } from 'jotai';
import DrawerPanel from './DrawerPanelContent';
import { drawerPanelContentAtom } from '../../state/atoms/drawerPanelContentAtom';
import { notificationDrawerExpandedAtom } from '../../state/atoms/notificationDrawerAtom';
import { useRemoteHook } from '@scalprum/react-core';
import { useFlag } from '@unleash/proxy-client-react';

const ThrowingComponent = () => {
  throw new Error('Module runtime error');
};

const mockHelpCommit = jest.fn();
const MockHelpPanel = ({ toggleDrawer }: { toggleDrawer: () => void }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    mockHelpCommit(!!ref.current?.closest('.learningResources--standalone'));
  });
  return (
    <div data-testid="scalprum-content" ref={ref}>
      <input aria-label="Help search" />
      <input aria-label="Filter" type="checkbox" />
      <button onClick={toggleDrawer}>Close Help</button>
      <div className="virtualAssistant">Embedded assistant</div>
    </div>
  );
};

jest.mock('@scalprum/react-core', () => ({
  useRemoteHook: jest.fn(() => ({ hookResult: null })),
  ScalprumComponent: (props: Record<string, unknown>) => {
    if (props.scope === 'throwing-module') {
      return <ThrowingComponent />;
    }
    if (props.scope === 'learningResources') {
      return <MockHelpPanel toggleDrawer={props.toggleDrawer as () => void} />;
    }
    return <div data-testid="scalprum-content" data-scope={props.scope} data-error-component={props.ErrorComponent ? 'present' : 'absent'} />;
  },
}));

jest.mock('@unleash/proxy-client-react', () => ({ useFlag: jest.fn(() => false) }));
jest.mock('../../utils/common', () => ({ ...jest.requireActual('../../utils/common'), ITLess: () => false }));

jest.mock('@redhat-cloud-services/frontend-components/Spinner', () => ({
  __esModule: true,
  default: () => <div data-testid="spinner" />,
}));

describe('DrawerPanelContent', () => {
  const toggleDrawer = jest.fn();

  const renderDrawerPanel = (store: ReturnType<typeof createStore>) =>
    render(
      <Provider store={store}>
        <DrawerPanel toggleDrawer={toggleDrawer} />
      </Provider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useFlag).mockReturnValue(false);
    jest.mocked(useRemoteHook).mockReturnValue({ hookResult: null } as ReturnType<typeof useRemoteHook>);
  });

  it('preserves Help search and filters across a closed drawer and standalone fullscreen', () => {
    jest.mocked(useFlag).mockReturnValue(true);
    const store = createStore();
    store.set(drawerPanelContentAtom, { scope: 'learningResources', module: './HelpPanel' });
    const view = () => (
      <Provider store={store}>
        <DrawerPanel toggleDrawer={() => store.set(notificationDrawerExpandedAtom, false)} />
      </Provider>
    );
    store.set(notificationDrawerExpandedAtom, true);
    const { getByLabelText, getByRole, getByTestId, rerender } = render(view());
    fireEvent.change(getByLabelText('Help search'), { target: { value: 'network' } });
    fireEvent.click(getByLabelText('Filter'));
    fireEvent.click(getByRole('button', { name: 'Close Help' }));
    const helpPanel = getByTestId('scalprum-content');
    mockHelpCommit.mockClear();
    jest.mocked(useRemoteHook).mockReturnValue({ hookResult: 'standalone' } as ReturnType<typeof useRemoteHook>);
    rerender(view());
    expect(mockHelpCommit.mock.calls.map(([hidden]) => hidden)).toEqual([true]);
    expect(getByTestId('scalprum-content')).toBe(helpPanel);
    expect(getByTestId('scalprum-content').closest('.learningResources--standalone')).toBeInTheDocument();
    expect(store.get(notificationDrawerExpandedAtom)).toBe(false);
    jest.mocked(useRemoteHook).mockReturnValue({ hookResult: null } as ReturnType<typeof useRemoteHook>);
    mockHelpCommit.mockClear();
    rerender(view());
    expect(mockHelpCommit.mock.calls.map(([hidden]) => hidden)).toEqual([false]);
    expect(getByTestId('scalprum-content')).toBe(helpPanel);
    expect(getByTestId('scalprum-content').closest('.learningResources--standalone')).not.toBeInTheDocument();
    act(() => store.set(notificationDrawerExpandedAtom, true));
    expect(getByLabelText('Help search')).toHaveValue('network');
    expect(getByLabelText('Filter')).toBeChecked();
    expect(store.get(notificationDrawerExpandedAtom)).toBe(true);
  });

  it('keeps Help mounted and visible when the assistant gate changes', () => {
    jest.mocked(useFlag).mockReturnValue(true);
    jest.mocked(useRemoteHook).mockReturnValue({ hookResult: 'standalone' } as ReturnType<typeof useRemoteHook>);
    const store = createStore();
    store.set(drawerPanelContentAtom, { scope: 'learningResources', module: './HelpPanel' });
    const view = () => (
      <Provider store={store}>
        <DrawerPanel toggleDrawer={toggleDrawer} />
      </Provider>
    );
    const { getByLabelText, getByTestId, rerender } = render(view());
    const panel = getByTestId('scalprum-content');
    fireEvent.change(getByLabelText('Help search'), { target: { value: 'network' } });
    expect(panel.closest('.learningResources--standalone')).toBeInTheDocument();

    jest.mocked(useFlag).mockReturnValue(false);
    mockHelpCommit.mockClear();
    rerender(view());
    expect(mockHelpCommit.mock.calls.map(([hidden]) => hidden)).toEqual([false]);
    expect(getByTestId('scalprum-content')).toBe(panel);
    expect(getByLabelText('Help search')).toHaveValue('network');
  });

  it('should render null when no drawer content is set', () => {
    const store = createStore();
    const { container } = renderDrawerPanel(store);
    expect(container.innerHTML).toBe('');
  });

  it('should render ScalprumComponent when drawer content is set', () => {
    const store = createStore();
    store.set(drawerPanelContentAtom, { scope: 'notifications', module: './DrawerPanel' });
    const { getByTestId } = renderDrawerPanel(store);
    expect(getByTestId('scalprum-content')).toBeInTheDocument();
    expect(getByTestId('scalprum-content').getAttribute('data-scope')).toBe('notifications');
  });

  it('should pass ErrorComponent to ScalprumComponent', () => {
    const store = createStore();
    store.set(drawerPanelContentAtom, { scope: 'schedulerUi', module: './RootApp' });
    const { getByTestId } = renderDrawerPanel(store);
    expect(getByTestId('scalprum-content').getAttribute('data-error-component')).toBe('present');
  });

  it('should catch runtime errors from remote modules and show fallback', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const store = createStore();
    store.set(drawerPanelContentAtom, { scope: 'throwing-module', module: './Broken' });
    const { getByTestId } = renderDrawerPanel(store);
    expect(getByTestId('drawer-error-fallback')).toBeInTheDocument();
    consoleSpy.mockRestore();
  });

  it('should auto-close drawer when expanded but no content is set', async () => {
    const store = createStore();
    // Simulate the bug: expanded=true but no content (e.g. after page reload)
    store.set(notificationDrawerExpandedAtom, true);

    await act(async () => {
      renderDrawerPanel(store);
    });

    // Safety net should have closed the drawer
    expect(store.get(notificationDrawerExpandedAtom)).toBe(false);
  });

  it('should not close drawer when both expanded and content are set', async () => {
    const store = createStore();
    store.set(notificationDrawerExpandedAtom, true);
    store.set(drawerPanelContentAtom, { scope: 'notifications', module: './DrawerPanel' });

    await act(async () => {
      renderDrawerPanel(store);
    });

    // Drawer should remain open
    expect(store.get(notificationDrawerExpandedAtom)).toBe(true);
  });

  it('should not attempt to close when already collapsed and no content', async () => {
    const store = createStore();
    // Both false/undefined - default state, should be a no-op
    store.set(notificationDrawerExpandedAtom, false);

    await act(async () => {
      renderDrawerPanel(store);
    });

    expect(store.get(notificationDrawerExpandedAtom)).toBe(false);
  });

  it('should reset error boundary when drawer content changes', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const store = createStore();
    // First render a throwing module to trigger the error boundary
    store.set(drawerPanelContentAtom, { scope: 'throwing-module', module: './Broken' });
    const { getByTestId, rerender } = renderDrawerPanel(store);
    expect(getByTestId('drawer-error-fallback')).toBeInTheDocument();

    // Switch to a working module — key change should remount the boundary
    store.set(drawerPanelContentAtom, { scope: 'notifications', module: './DrawerPanel' });
    rerender(
      <Provider store={store}>
        <DrawerPanel toggleDrawer={toggleDrawer} />
      </Provider>
    );
    expect(getByTestId('scalprum-content')).toBeInTheDocument();
    consoleSpy.mockRestore();
  });

  it('should wrap notification content in NotificationDrawer with PF5 class', () => {
    const store = createStore();
    store.set(drawerPanelContentAtom, { scope: 'notifications', module: './DrawerPanel' });
    const { container } = renderDrawerPanel(store);
    const drawer = container.querySelector('.pf-v5-c-notification-drawer');
    expect(drawer).toBeInTheDocument();
    expect(drawer?.classList.contains('notifications')).toBe(true);
  });

  it('should wrap non-notification content in a plain div without NotificationDrawer styles', () => {
    const store = createStore();
    store.set(drawerPanelContentAtom, { scope: 'learningResources', module: './HelpPanel' });
    const { container } = renderDrawerPanel(store);
    expect(container.querySelector('.pf-v5-c-notification-drawer')).not.toBeInTheDocument();
    const wrapper = container.querySelector('.learningResources');
    expect(wrapper).toBeInTheDocument();
    expect(wrapper?.tagName).toBe('DIV');
  });

  it('should wrap scheduler content in a plain div without NotificationDrawer styles', () => {
    const store = createStore();
    store.set(drawerPanelContentAtom, { scope: 'schedulerUi', module: './RootApp' });
    const { container } = renderDrawerPanel(store);
    expect(container.querySelector('.pf-v5-c-notification-drawer')).not.toBeInTheDocument();
    const wrapper = container.querySelector('.schedulerUi');
    expect(wrapper).toBeInTheDocument();
    expect(wrapper?.tagName).toBe('DIV');
  });
});
