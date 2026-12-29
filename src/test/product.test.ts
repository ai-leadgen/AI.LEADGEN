import { describe, expect, it } from 'vitest';
import { canViewLead, isDemoCode, prices, leadsPerDay, scriptsPerMonth, monthlyRevenue, planFeatures, reminderDate } from '../lib/content';
import { leads, keywordLeads, videoScript } from '../lib/leads';
describe('brief product rules', () => {
 it('gives exactly five free previews out of fifteen', () => { expect(leads).toHaveLength(15); expect(leads.filter((_,i)=>canViewLead(i,false))).toHaveLength(5); expect(canViewLead(5,false)).toBe(false); });
 it('unlocks all fifteen in VIP demo mode', () => expect(leads.every((_,i)=>canViewLead(i,true))).toBe(true));
 it('accepts the specified VIP demo code and rejects others', () => { expect(isDemoCode('VIP888')).toBe(true); expect(isDemoCode('wrong')).toBe(false); });
 it('keeps all eight USD prices from the brief', () => expect(prices).toEqual([49.9,99.9,199.9,299.9,299.9,399.9,499.9,999.9]));
 it('keeps daily lead allowances', () => expect(leadsPerDay).toEqual([10,25,60,Infinity,10,30,100,Infinity]));
 it('keeps monthly script allowances', () => expect(scriptsPerMonth).toEqual([15,50,150,Infinity,15,80,300,Infinity]));
 it('normalizes annual revenue over twelve months', () => { expect(monthlyRevenue(399.9,12,true)).toBeCloseTo(399.9); expect(monthlyRevenue(49.9,10,false)).toBeCloseTo(499); });
 it('uses the entered keyword in the video hook, with a shot direction for every section', () => { const script = videoScript('弱電',0,1); expect(script.map(p=>p.key)).toEqual(['hook','body','action']); expect(script[0]?.line).toContain('弱電'); expect(script.every(p=>p.shot.length>0 && p.line.length>0)).toBe(true); });
 it('writes a different script on the next click', () => expect(videoScript('弱電',0,2)).not.toEqual(videoScript('弱電',0,1)));
 it('accepts the VIP code in any letter case', () => { expect(isDemoCode('vip888')).toBe(true); expect(isDemoCode(' Vip888 ')).toBe(true); });
 it('lists at least 12 features on each of the 8 plans', () => { for (let plan = 0; plan < 8; plan++) expect(planFeatures(plan,0).length).toBeGreaterThanOrEqual(12); });
 it('always returns tailored buyers for a searched keyword', () => { for (const q of ['弱電','保險','醫美','房仲','直銷','健身','xyz']) { const found = keywordLeads(q,0); expect(found.length).toBeGreaterThan(0); expect(found.every(l=>l.title.includes(q))).toBe(true); } expect(keywordLeads('弱電',0)[0]?.title).toBe('【弱電工程需求】新辦公室裝潢急尋弱電布線與監視器廠商'); });
 it('schedules the billing reminder three days before the charge', () => expect(reminderDate(new Date('2027-01-10T00:00:00Z')).toISOString()).toBe('2027-01-07T00:00:00.000Z'));
});
