import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { methodData } from '@/data';
import { vasMethodNames } from '@/data/vasMethods';
import { vasSupport } from '@/data/vasSupport';
import { productMappings } from '@/data/productMappings';
import VasMapPage from './VasMapPage';
import { VasEvidence, VasName } from '@/components/VasCounterpartsCard';

describe('ANET to VAS synchronization', () => {
  it('preserves membership and exact legacy destinations', () => {
    expect(Object.keys(methodData)).toHaveLength(15);
    expect(Object.keys(vasMethodNames)).toHaveLength(14);
    const expected = {sim:[['unifiedCheckout','primary']], accepthosted:[['unifiedCheckout','primary']], dpm:[['microform','primary'],['unifiedCheckout','alternate']], soapApi:[['restPayments','primary']], nvpApi:[['restPayments','primary']], silentPost:[['webhooks','primary']]};
    Object.entries(expected).forEach(([id,pairs]) => expect(methodData[id].vasCounterparts?.map(cp => [cp.id,cp.role])).toEqual(pairs));
    Object.values(methodData).forEach(method => method.vasCounterparts?.forEach(cp => expect(vasMethodNames[cp.id]).toBeDefined()));
    expect(methodData.oauth.vasCounterparts).toEqual([]);
    expect(methodData.medusa.vasCounterparts).toEqual([]);
    expect(methodData.acceptjs.vasCounterparts).toHaveLength(2);
    expect(methodData.acceptcustomer.vasCounterparts?.[1].note).toContain('profiles move to TMS');
  });
  it('keeps support evidence separate and handles missing metadata', () => {
    expect(renderToStaticMarkup(<VasEvidence id="unifiedCheckout" />)).toContain('SMB Support: Yes. Evidence: Verified');
    expect(renderToStaticMarkup(<VasEvidence id="missing" />)).toContain('SMB Support: Unknown. Evidence: To verify');
    expect(renderToStaticMarkup(<VasEvidence id="payerAuth" />)).toContain('No catalog mapping linked');
    expect(vasSupport.flexApi).toMatchObject({smbSupport:'unknown', evidence:'to-verify'});
    expect(Object.entries(vasSupport).filter(([id]) => id !== 'unifiedCheckout').every(([,s]) => s.evidence === 'to-verify')).toBe(true);
    expect(Object.values(methodData).every(m => !m.vasCounterparts?.some(cp => cp.id === 'flexApi'))).toBe(true);
    expect(renderToStaticMarkup(<VasName id="unifiedCheckout" />)).not.toContain('<a');
  });
  it('renders complete semantic map with mapping-only products and safe navigation', () => {
    const markup=renderToStaticMarkup(<StaticRouter location="/vas-map"><VasMapPage /></StaticRouter>);
    expect(markup).toContain('scope="col"'); expect(markup).toContain('scope="row"');
    expect(markup).toContain('overflow-x-auto'); expect(markup).toContain('<caption');
    expect(markup).toContain('href="/overview/sim"'); expect(markup).toContain('Visa SMB resource (unverified');
    expect(markup).toContain('No support'); expect(markup).toContain('No VAS mapping yet'); expect(markup).toContain('No ANET counterpart');
    expect(markup).toContain('Shopify'); expect(markup).toContain('New install/setup');
    expect(markup).not.toContain('/overview/Shopify');
    expect(markup).not.toMatch(/Secure Acceptance|Simple Order/);
    expect(productMappings).toHaveLength(12);
    const header=readFileSync(resolve('src/components/SiteHeader.tsx'),'utf8');
    expect(header).toContain('to: "/vas-map"'); expect(header).toContain('aria-current'); expect(header).toContain('Mobile navigation');
  });
  it('keeps product and support mirrors equal to the VAS source when checked out', () => {
    const sibling=resolve('../../../apt-vas-integration-toolbox/apps/web/src/data');
    if(!existsSync(sibling)) return;
    expect(readFileSync(resolve('src/data/productMappings.ts'),'utf8')).toBe(readFileSync(resolve(sibling,'productMappings.ts'),'utf8'));
    for(const [id,metadata] of Object.entries(vasSupport)) {
      const source=readFileSync(resolve(sibling,'methods',id+'.ts'),'utf8');
      expect(source).toContain("smbSupport: '"+metadata.smbSupport+"'");
      if(metadata.catalog) expect(source).toContain("mappingId: '"+metadata.catalog.mappingId+"', status: '"+metadata.catalog.status+"'");
    }
  });
  it('uses configured target links but never links unknown IDs', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_VAS_TOOLBOX_URL','https://vas.example/');
    try {
      const {VasName: Name}=await import('@/components/VasCounterpartsCard');
      expect(renderToStaticMarkup(<Name id="microform" />)).toContain('https://vas.example/overview/microform');
      expect(renderToStaticMarkup(<Name id="missing" />)).not.toContain('<a');
    } finally { vi.unstubAllEnvs(); vi.resetModules(); }
  });
});
