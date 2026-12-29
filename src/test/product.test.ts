import { describe, expect, it } from 'vitest';
import { canViewLead, isDemoCode, prices, leadsPerDay, scriptsPerMonth, monthlyRevenue } from '../lib/content';
import { leads, scriptFor } from '../lib/leads';
describe('brief product rules', () => {
 it('gives exactly five free previews out of fifteen', () => { expect(leads).toHaveLength(15); expect(leads.filter((_,i)=>canViewLead(i,false))).toHaveLength(5); expect(canViewLead(5,false)).toBe(false); });
 it('unlocks all fifteen in VIP demo mode', () => expect(leads.every((_,i)=>canViewLead(i,true))).toBe(true));
 it('accepts the specified VIP demo code and rejects others', () => { expect(isDemoCode('VIP888')).toBe(true); expect(isDemoCode('wrong')).toBe(false); });
 it('keeps all eight USD prices from the brief', () => expect(prices).toEqual([49.9,99.9,199.9,299.9,299.9,399.9,499.9,999.9]));
 it('keeps daily lead allowances', () => expect(leadsPerDay).toEqual([10,25,60,Infinity,10,30,100,Infinity]));
 it('keeps monthly script allowances', () => expect(scriptsPerMonth).toEqual([15,50,150,Infinity,15,80,300,Infinity]));
 it('normalizes annual revenue over twelve months', () => { expect(monthlyRevenue(399.9,12,true)).toBeCloseTo(399.9); expect(monthlyRevenue(49.9,10,false)).toBeCloseTo(499); });
 it('uses the entered industry in the video hook', () => expect(scriptFor('Insurance',2)[0]).toContain('Insurance'));
});
