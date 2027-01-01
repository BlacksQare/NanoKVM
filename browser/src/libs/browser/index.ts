export type System = 'Windows' | 'macOS' | 'Linux' | 'Unknown';

export function getOperatingSystem(): System {
  if (typeof window === 'undefined') {
    return 'Unknown';
  }

  if ('userAgentData' in navigator) {
    // @ts-expect-error check userAgentData.platform
    const platform = navigator.userAgentData?.platform?.toLowerCase();
    if (platform) {
      if (platform === 'windows') return 'Windows';
      if (platform === 'macos') return 'macOS';
      if (platform === 'linux' || platform === 'android') return 'Linux';
    }
  }

  // Fallback to User Agent
  const userAgent = navigator.userAgent;

  if (/Win/i.test(userAgent)) return 'Windows';
  if (/Mac|iPhone|iPod|iPad/i.test(userAgent)) return 'macOS';
  if (/Linux|Android/i.test(userAgent)) return 'Linux';

  return 'Unknown';
}

export function isChromeBrowser(): boolean {
  if (typeof window === 'undefined' || !window.navigator) {
    return false;
  }

  if ('userAgentData' in navigator) {
    // @ts-expect-error userAgentData.brands
    return navigator.userAgentData?.brands?.some(
      (brand: any) => brand.brand === 'Google Chrome' || brand.brand === 'Chromium'
    );
  }

  const userAgent = navigator.userAgent;
  const vendor = navigator.vendor;

  return (
    /Chrome|Chromium/.test(userAgent) &&
    /Google Inc/.test(vendor) &&
    !/Edg/.test(userAgent) &&
    !/OPR/.test(userAgent)
  );
}

type Browser = {
  name: string;
  /** Where the browser reads policies on Linux */
  policyDirectory: string;
};

export function getBrowser(): Browser {
  // @ts-expect-error userAgentData.brands
  const brands: { brand: string }[] = navigator.userAgentData?.brands ?? [];
  const has = (name: string) => brands.some(({ brand }) => brand === name);

  if ('brave' in navigator || has('Brave')) {
    return { name: 'Brave', policyDirectory: '/etc/brave/policies/managed' };
  }
  if (has('Microsoft Edge')) {
    return { name: 'Edge', policyDirectory: '/etc/opt/edge/policies/managed' };
  }
  if (has('Chromium') && !has('Google Chrome')) {
    return { name: 'Chromium', policyDirectory: '/etc/chromium/policies/managed' };
  }
  return { name: 'Chrome', policyDirectory: '/etc/opt/chrome/policies/managed' };
}
