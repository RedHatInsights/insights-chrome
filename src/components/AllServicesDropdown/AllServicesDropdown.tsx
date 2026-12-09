import React, { useEffect, useRef, useState } from 'react';
import { Backdrop } from '@patternfly/react-core/dist/dynamic/components/Backdrop';
import { Bullseye } from '@patternfly/react-core/dist/dynamic/layouts/Bullseye';
import { MenuToggle } from '@patternfly/react-core/dist/dynamic/components/MenuToggle';
import { Panel, PanelMain } from '@patternfly/react-core/dist/dynamic/components/Panel';
import { Popper } from '@patternfly/react-core/dist/dynamic/helpers/Popper/Popper';
import { Spinner } from '@patternfly/react-core/dist/dynamic/components/Spinner';
import ThIcon from '@patternfly/react-icons/dist/dynamic/icons/th-icon';
import { useAtomValue } from 'jotai';

import './AllServicesDropdown.scss';
import AllServicesPortal from './AllServicesMenu';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import { useLocation } from 'react-router-dom';
import useAllServices from '../../hooks/useAllServices';
import useFavoritedServices from '../../hooks/useFavoritedServices';
import { layoutLightwellHeaderAtom } from '../../state/atoms/releaseAtom';

export type ServicesNewNavProps = {
  Footer?: React.ReactNode;
};

const AllServicesDropdown = () => {
  const intl = useIntl();
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const isLightwellHeader = useAtomValue(layoutLightwellHeaderAtom);
  const { linkSections, ready } = useAllServices();
  const favoritedServices = useFavoritedServices();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const handleMenuKeys = (event: KeyboardEvent) => {
    if (!isOpen) {
      return;
    }
    if (menuRef.current?.contains(event.target as Node) || toggleRef.current?.contains(event.target as Node)) {
      if (event.key === 'Escape' || event.key === 'Tab') {
        setIsOpen((prev) => !prev);
        toggleRef.current?.focus();
      }
    }
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (isOpen && !menuRef.current?.contains(event.target as Node)) {
      setIsOpen(false);
    }
  };

  React.useEffect(() => {
    window.addEventListener('keydown', handleMenuKeys);
    window.addEventListener('click', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleMenuKeys);
      window.removeEventListener('click', handleClickOutside);
    };
  }, [isOpen, menuRef]);

  const onToggleClick = () => {
    /**
     * Why timeout?
     * We need to wait for the click event to propagate to the document and close any other open dropdowns.
     * The set state must be pushed to the end of the que. Otherwise the handleClickOutside will be called after the dropdown
     * was opened and it will close it again.
     */
    setTimeout(() => {
      setIsOpen(!isOpen);
    });
  };

  const toggle = isLightwellHeader ? (
    <MenuToggle
      ouiaId="AllServices-DropdownToggle"
      aria-label={intl.formatMessage(messages.allServicesMenuToggle)}
      className="chr-c-link-service-toggle"
      ref={toggleRef}
      onClick={onToggleClick}
      isExpanded={isOpen}
      variant="plain"
    >
      <ThIcon />
    </MenuToggle>
  ) : (
    <MenuToggle
      ouiaId="AllServices-DropdownToggle"
      className="chr-c-link-service-toggle pf-v6-u-pr-sm"
      ref={toggleRef}
      onClick={onToggleClick}
      isExpanded={isOpen}
      isFullHeight
    >
      <ThIcon className="pf-v6-u-mr-sm" />
      {intl.formatMessage(messages.hybridCloudConsoleProductName)}
    </MenuToggle>
  );

  return (
    <Popper
      trigger={toggle}
      appendTo={document.body}
      isVisible={isOpen}
      popper={
        <>
          {ready ? (
            <AllServicesPortal favoritedServices={favoritedServices} linkSections={linkSections} menuRef={menuRef} setIsOpen={setIsOpen} isOpen={isOpen} />
          ) : (
            <div ref={menuRef} className="pf-v6-c-dropdown chr-c-page__services-nav-dropdown-menu" data-testid="chr-c__find-app-service">
              <Backdrop>
                <Panel variant="raised" className="pf-v6-c-dropdown__menu pf-v6-u-p-0 pf-v6-u-w-100 chr-c-panel-services-nav ">
                  <PanelMain>
                    <Bullseye>
                      <Spinner />
                    </Bullseye>
                  </PanelMain>
                </Panel>
              </Backdrop>
            </div>
          )}
        </>
      }
    />
  );
};

export default AllServicesDropdown;
