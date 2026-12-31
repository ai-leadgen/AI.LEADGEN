import { describe, expect, it } from 'vitest';
import { canUnlockLead, leadCardLimit, prices, originalPrices, isAnnual, monthlyRevenue, planFeatures, reminderDate, industries } from '../lib/content';
import { keywordLeads, videoScript } from '../lib/leads';
import { teaserLeads, memberLeads } from '../lib/lead-pool.server';
import zhTW from '../lib/lead-pool/zh-TW.json';
import zhCN from '../lib/lead-pool/zh-CN.json';
import en from '../lib/lead-pool/en.json';
import ja from '../lib/lead-pool/ja.json';
import ko from '../lib/lead-pool/ko.json';
import { isPreviewHost } from '../lib/preview-host';
import { issueToken, openDashboard, tokenValid } from '../lib/admin.server';
import { closingSteps, regionDetail, regionLabel, regionOf, regions } from '../lib/regions';
import { hasFullAccess } from '../lib/billing';

describe('product rules', () => {
 it('shows simulation only on recognised preview hosts, not published sites', () => { for (const host of ['localhost','id-preview--abc.lovable.app','id-preview-6--abc.lovable.app','preview-abc123--slug.lovable.app']) expect(isPreviewHost(host)).toBe(true); for (const host of ['leadgen.lovable.app','leadgen.com','id-preview--abc.evil.com','id-preview--abc.lovable.app.evil.com']) expect(isPreviewHost(host)).toBe(false); });
 it('shows guests exactly 12 teaser cards and no unlocked scripts', () => { expect(teaserLeads(0).slice(0,leadCardLimit(false))).toHaveLength(12); expect(canUnlockLead(0,false)).toBe(false); expect(teaserLeads(0)[0]).not.toHaveProperty('opener'); expect(teaserLeads(0)[0]).not.toHaveProperty('insight'); });
 it('unlocks exactly 25 full leads for a verified free member', () => { expect(memberLeads(0)).toHaveLength(25); expect(canUnlockLead(24,true)).toBe(true); expect(canUnlockLead(25,true)).toBe(false); });
 it('allows a paid verified member to unlock the entire pool, never a guest', () => { expect(canUnlockLead(61,true,true)).toBe(true); expect(canUnlockLead(0,false,true)).toBe(false); });
 it('has 60+ diverse prospects across every requested industry', () => { expect(zhTW.length).toBeGreaterThanOrEqual(60); for (const ind of industries) expect(zhTW.some(row=>row.ind===ind)).toBe(true); });
 it('has unique titles, insights, and DM scripts in all five languages', () => { for (const pool of [zhTW,zhCN,en,ja,ko]) { expect(pool).toHaveLength(62); for (const key of ['t','k','s'] as const) expect(new Set(pool.map(row=>row[key])).size).toBe(pool.length); } });
 it('shows a source and a real pain teaser for every prospect', () => { expect(teaserLeads(0).every(row=>row.source.length>0 && row.pain.length>0 && row.hint.length>0)).toBe(true); });
 it('uses the exact early-bird and original USD prices', () => { expect(prices).toEqual([49.9,99.9,199.9,299.9,399.9,499.9,3999,4999]); expect(originalPrices).toEqual([59.9,119.9,229.9,339.9,449.9,559.9,5398.8,6718.8]); });
 it('has six monthly and two annual plans', () => expect(prices.map((_,i)=>isAnnual(i))).toEqual([false,false,false,false,false,false,true,true]));
 it('normalizes annual revenue over twelve months', () => { expect(monthlyRevenue(3999,12,true)).toBe(3999); expect(monthlyRevenue(49.9,10,false)).toBeCloseTo(499); });
 it('lists at least 12 features on each of the 8 plans', () => { for (let plan=0;plan<8;plan++) expect(planFeatures(plan,0).length).toBeGreaterThanOrEqual(12); });
 it('always returns tailored buyers for a searched keyword', () => { for (const q of ['弱電','保險','醫美','房仲','直銷','健身','xyz']) { const found=keywordLeads(q,0); expect(found.length).toBeGreaterThan(0); expect(found.every(l=>l.title.includes(q))).toBe(true); } });
 it('uses the keyword in the video hook and includes shot directions', () => { const script=videoScript('弱電',0,1); expect(script.map(p=>p.key)).toEqual(['hook','body','action']); expect(script[0]?.line).toContain('弱電'); expect(script.every(p=>p.shot.length>0 && p.line.length>0)).toBe(true); });
 it('writes a different template on the next click', () => expect(videoScript('弱電',0,2)).not.toEqual(videoScript('弱電',0,1)));
 it('schedules the billing reminder three days before the charge', () => expect(reminderDate(new Date('2027-01-10T00:00:00Z')).toISOString()).toBe('2027-01-07T00:00:00.000Z'));
 it('refuses a short configured admin password before any dashboard access', async () => { const previous=process.env['ADMIN_DASHBOARD_PASSWORD']; process.env['ADMIN_DASHBOARD_PASSWORD']='short'; expect(await openDashboard('short','test')).toEqual({status:'setup'}); if(previous) process.env['ADMIN_DASHBOARD_PASSWORD']=previous; else delete process.env['ADMIN_DASHBOARD_PASSWORD']; });

 it('offers the seven target regions with their published buyer counts', () => {
  expect(regions.map(r => [r.key, r.count])).toEqual([['global', 1280000], ['tw', 145200], ['us', 380500], ['jp', 192400], ['kr', 168900], ['sgmy', 118300], ['hkmo', 105600]]);
  expect(regionLabel(regionOf('tw'), 0)).toBe('🇹🇼 台灣 (Taiwan - 145,200+ 精準買家)');
  expect(regionLabel(regionOf('global'), 0)).toBe('🌍 全球市場 (Global - 1,280,000+ 精準買家)');
  expect(regionOf('nowhere').key).toBe('global');
 });
 it('localises every buyer to the region currency with a three-step closing guide', () => {
  expect(regionDetail(regionOf('tw'), 1, 0).budget).toContain('25,600');
  expect(regionDetail(regionOf('jp'), 1, 3).budget).toMatch(/120,000/);
  for (const region of regions) for (const lang of [0, 1, 2, 3, 4] as const) {
   const detail = regionDetail(region, 7, lang);
   const steps = closingSteps('hello', detail, lang);
   expect(detail.city && detail.pain && detail.pay).toBeTruthy();
   expect(steps).toHaveLength(3);
   expect(steps[0]).toBe('hello');
   expect(steps[1]).toContain(detail.city);
   expect(steps[2]).toContain(detail.budget);
   expect(steps.join('')).not.toMatch(/\{(city|budget|pay)\}/);
  }
 });
 it('gives owners and VIP members full access free, and suspended members none', () => {
  expect(hasFullAccess({ admin: true, status: 'active' }, false)).toBe(true);
  expect(hasFullAccess({ admin: false, status: 'vip' }, false)).toBe(true);
  expect(hasFullAccess({ admin: false, status: 'active' }, false)).toBe(false);
  expect(hasFullAccess({ admin: false, status: 'active' }, true)).toBe(true);
  expect(hasFullAccess({ admin: false, status: 'suspended' }, true)).toBe(false);
 });
 it('accepts an admin pass only while it is unexpired and signed with the private password', () => {
  const key = 'a-long-private-key';
  const pass = issueToken(key, 1000);
  expect(tokenValid(pass, key, 2000)).toBe(true);
  expect(tokenValid(pass, key, 1000 + 31 * 60_000)).toBe(false);
  expect(tokenValid(pass, 'another-private-key', 2000)).toBe(false);
  expect(tokenValid(`${9e15}.${pass.split('.')[1]}`, key, 2000)).toBe(false);
  expect(tokenValid(undefined, key)).toBe(false);
  expect(tokenValid(pass, null, 2000)).toBe(false);
 });
});
