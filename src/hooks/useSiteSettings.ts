import { useContext } from 'react';
import { SiteSettingsContext } from '../context/siteSettingsState';

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
