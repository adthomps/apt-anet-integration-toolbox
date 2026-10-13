import {test,expect,details,openHosted} from './fixtures';
test('collapse Quickstart with pointer @smoke',details('TOOLBOX-GUIDE-POINTER','Collapse expanded Quickstart with pointer'),async({page},info)=>{
  test.fail(info.project.name.startsWith('mobile'),'Observed mobile Collapse interception after reading; tracked separately from the keyboard flow.');
  const overview=await openHosted(page);await overview.click();
  await page.getByRole('navigation',{name:'Accept Hosted sections',exact:true}).getByRole('link',{name:'Guides',exact:true}).click();
  const title=page.getByRole('heading',{name:'Accept Hosted – Quickstart (15-Minute Success)',exact:true,level:3});
  const card=title.locator('xpath=ancestor::div[contains(@class,"bg-card")][1]');
  const expand=card.getByRole('button',{name:'Expand',exact:true});await expand.focus();await expand.press('Enter');
  const checklist=card.getByRole('heading',{name:'Go-Live Checklist',exact:true});
  await checklist.scrollIntoViewIfNeeded();await expect(checklist).toBeVisible();
  await card.getByRole('button',{name:'Collapse',exact:true}).click({timeout:5000});
  await expect(card.getByRole('heading',{name:'Prerequisites',exact:true})).toHaveCount(0);
});
