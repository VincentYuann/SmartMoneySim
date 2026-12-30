import { describe, expect, it } from 'vitest';
import { isAllowedFetchSite } from '../src/server/http.js';

describe('isAllowedFetchSite', () => {
  it('allows same-origin, same-site, none, and missing headers', () => {
    expect(isAllowedFetchSite(undefined)).toBe(true);
    expect(isAllowedFetchSite('same-origin')).toBe(true);
    expect(isAllowedFetchSite('same-site')).toBe(true);
    expect(isAllowedFetchSite('none')).toBe(true);
  });

  it('allows cross-site top-level GET/HEAD document navigations to non-API pages', () => {
    expect(
      isAllowedFetchSite('cross-site', {
        method: 'GET',
        pathname: '/',
        modeHeader: 'navigate',
        destHeader: 'document',
      }),
    ).toBe(true);

    expect(
      isAllowedFetchSite('cross-site', {
        method: 'HEAD',
        pathname: '/cockpit',
        modeHeader: 'navigate',
        destHeader: 'document',
      }),
    ).toBe(true);
  });

  it('blocks cross-site API requests even on GET document navigations', () => {
    expect(
      isAllowedFetchSite('cross-site', {
        method: 'GET',
        pathname: '/api/state',
        modeHeader: 'navigate',
        destHeader: 'document',
      }),
    ).toBe(false);
  });

  it('blocks cross-site mutations, background fetches, and iframes', () => {
    expect(
      isAllowedFetchSite('cross-site', {
        method: 'POST',
        pathname: '/',
        modeHeader: 'navigate',
        destHeader: 'document',
      }),
    ).toBe(false);

    expect(
      isAllowedFetchSite('cross-site', {
        method: 'GET',
        pathname: '/',
        modeHeader: 'cors',
        destHeader: 'empty',
      }),
    ).toBe(false);

    expect(
      isAllowedFetchSite('cross-site', {
        method: 'GET',
        pathname: '/',
        modeHeader: 'navigate',
        destHeader: 'iframe',
      }),
    ).toBe(false);
  });
});
