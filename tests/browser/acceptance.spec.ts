import AxeBuilder from '@axe-core/playwright';
import { test,expect,details } from './fixtures';
test('PCI legend preserves accessible term-description pairs @acceptance @smoke',details('TOOLBOX-LEGEND','Understand method badge definitions'),async({page})=>{
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Methods',exact:true})).toBeVisible();
  const legend=page.locator('dl').filter({has:page.locator('dt').filter({hasText:'SAQ A:'})});
  await expect(legend).toHaveCount(1);
  const audit=await new AxeBuilder({page}).include('dl').withRules(['definition-list','dlitem']).analyze();
  await expect(audit.violations.map(v=>v.id)).toEqual([]);
  await expect(legend.locator(':scope > div > dt')).toHaveCount(2);
  await expect(legend.locator(':scope > div > dd')).toHaveCount(2);
  await expect(legend).toContainText('SAQ A:');
  await expect(legend).toContainText('SAQ A-EP:');
});
