import React from 'react';
import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import AllServicesTabs from './AllServicesTabs';
import { ITLess } from '../../utils/common';

jest.mock('../../utils/common', () => ({
  ...jest.requireActual('../../utils/common'),
  ITLess: jest.fn(),
}));

jest.mock('./PlatformServicesLinks', () => ({
  __esModule: true,
  default: () => <div data-testid="platform-services-links" />,
}));

jest.mock('./LightwellServicesLink', () => ({
  __esModule: true,
  default: () => <div data-testid="lightwell-services-link" />,
}));

const renderTabs = () =>
  render(
    <IntlProvider locale="en">
      <MemoryRouter>
        <AllServicesTabs
          activeTabKey=""
          handleTabClick={jest.fn()}
          isExpanded
          onToggle={jest.fn()}
          linkSections={[]}
          tabContentRef={React.createRef<HTMLElement>()}
          onTabClick={jest.fn()}
          activeTabTitle=""
          setIsExpanded={jest.fn()}
        />
      </MemoryRouter>
    </IntlProvider>
  );

describe('AllServicesTabs', () => {
  const mockedITLess = ITLess as jest.MockedFunction<typeof ITLess>;

  it('should render the Lightwell section outside of ITLess environments', () => {
    mockedITLess.mockReturnValue(false);
    renderTabs();
    expect(screen.queryAllByTestId('lightwell-services-link').length).toBeGreaterThan(0);
    expect(screen.queryAllByText('Lightwell').length).toBeGreaterThan(0);
  });

  it('should not render the Lightwell section in ITLess environments', () => {
    mockedITLess.mockReturnValue(true);
    renderTabs();
    expect(screen.queryAllByTestId('lightwell-services-link')).toHaveLength(0);
    expect(screen.queryAllByText('Lightwell')).toHaveLength(0);
  });

  it('should keep rendering the platform services in ITLess environments', () => {
    mockedITLess.mockReturnValue(true);
    renderTabs();
    expect(screen.queryAllByTestId('platform-services-links').length).toBeGreaterThan(0);
  });
});
