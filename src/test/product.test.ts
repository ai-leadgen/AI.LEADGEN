import { describe, expect, it } from 'vitest';
import { canUnlockLead, leadCardLimit, prices, originalPrices, isAnnual, monthlyRevenue, planFeatures, reminderDate, industries } from '../lib/content';
import { keywordLeads, videoScript } from '../lib/leads';
import { teaserLeads, memberLeads } from '../lib/lead-pool.server';
import zhTW from '../lib/lead-pool/zh-TW.json';
import zhCN from '../lib/lead-pool/zh-CN.json';
import en from '../lib/lead-pool/en.json';
import ja from '../lib/lead-pool/ja.json';
import ko from '../lib/lead-pool/ko.json';
import { openDashboard } from '../lib/admin.server';

describe('product rules', () => {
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
});
