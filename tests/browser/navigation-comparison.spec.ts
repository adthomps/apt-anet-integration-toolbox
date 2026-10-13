import {test,expect,Journey,details} from './fixtures';
test('compare matrix navigation routes @smoke',details('TOOLBOX-ROUTES','Compare two routes to the feature matrix'),async({page},info)=>{
  const measurements=[];
  for(const route of ['inline','header'] as const){
    await page.goto('/');await expect(page.getByRole('heading',{name:'Methods',exact:true})).toBeVisible();
    await page.evaluate(()=>scrollTo(0,0));
    await expect(page.getByRole('tab',{name:'All Methods',exact:true})).toHaveAttribute('aria-selected','true');
    const j=new Journey();
    if(route==='inline')await j.click('Open inline Feature Matrix link',()=>page.getByRole('link',{name:'Compare them in the Feature Matrix',exact:true}).click());
    else{
      const toggle=page.getByRole('button',{name:'Open navigation menu',exact:true});
      const mobile=await toggle.isVisible();
      if(mobile)await j.click('Open navigation menu',()=>toggle.click());
      const nav=page.getByRole('navigation',{name:mobile?'Mobile navigation':'Primary navigation',exact:true});
      await j.click('Open header Feature Matrix',()=>nav.getByRole('link',{name:'Feature Matrix',exact:true}).click());
    }
    await expect(page.getByRole('heading',{name:'API Feature Matrix',exact:true})).toBeVisible();
    await expect(page.getByRole('table').first()).toBeVisible();
    measurements.push({route,clicks:j.clicks,durationMs:Date.now()-j.started,steps:j.steps});
  }
  await info.attach('route-comparison.json',{body:JSON.stringify({project:info.project.name,start:'Home, All Methods, scroll top, menu closed',measurements,optimality:'not-assessed',limitations:'Two observed routes only; automated time excludes human discovery/comprehension.'}),contentType:'application/json'});
  expect(measurements[0].clicks).toBe(1);
  expect(measurements[1].clicks).toBe(info.project.name.startsWith('mobile')?2:1);
});
