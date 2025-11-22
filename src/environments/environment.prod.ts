export const environment = {
  production: true,
  baseUrl: `${location.protocol}//${location.origin.includes('rccgetour.org') ? 'rccgetour.org' : 'rccgworld.org'}:${location.protocol === 'https:' ? '2440' : '3050'}`
};
