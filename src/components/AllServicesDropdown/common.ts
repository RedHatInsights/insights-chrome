import { createContext } from 'react';
import type { AllServicesSection } from '../AllServices/allServicesLinks';

export const TAB_CONTENT_ID = 'refTab1Section';
export const FAVORITE_TAB_ID = 'favorites';
export const getServiceTabKey = (section: AllServicesSection, index: number) => (section.id ? `service-${section.id}` : index);

export const AllServicesDropdownContext = createContext<{ onLinkClick: () => void }>({
  onLinkClick: () => undefined,
});
