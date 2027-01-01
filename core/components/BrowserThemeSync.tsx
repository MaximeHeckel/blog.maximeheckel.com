import { useRouter } from 'next/router';

import { useThemeColor } from '@core/hooks/useThemeColor';

/** Synchronize the document's browser chrome color without a DOM overlay. */
const BrowserThemeSync = () => {
  const router = useRouter();
  useThemeColor(router.pathname === '/');

  return null;
};

export { BrowserThemeSync };
