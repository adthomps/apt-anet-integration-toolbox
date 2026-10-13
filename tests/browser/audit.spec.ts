import AxeBuilder from '@axe-core/playwright';
import { mkdir,writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test,expect } from './fixtures';
const routes=['/','/overview/accepthosted','/guides/accepthosted','/feature-matrix'];
test('explore and audit reference pages @explore',async({page},info)=>{
  test.setTimeout(240000);
  const findings:any[]=[],inventory:any[]=[],pages:any[]=[];
  const root=path.join('reports',process.env.APT_RUN_ID!,'toolbox-reference--'+info.project.name);
  await mkdir(path.join(root,'screens'),{recursive:true});
  for(const [index,route] of routes.entries()){
    const started=Date.now(),response=await page.goto(route);
    await expect(page.locator('h1').first()).toBeVisible();
    const url=page.url(),common={schemaVersion:1,repo:'apt-anet-integration-toolbox',surface:'toolbox-reference',viewport:info.project.name,url};
    const elements=await page.locator('a,button,input,select').evaluateAll(items=>items.map(e=>({tag:e.tagName.toLowerCase(),role:e.getAttribute('role')||(e.tagName==='A'?'link':e.tagName==='BUTTON'?'button':''),name:(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,120),href:e.tagName==='A'?(e as HTMLAnchorElement).href:undefined,visible:(e as HTMLElement).offsetWidth>0})));
    inventory.push(...elements.map(e=>({...common,...e,suggestedLocator:e.href?`a[href=${JSON.stringify(e.href)}]`:'',locatorUnique:false})));
    const add=(ruleId:string,title:string,severity:string,category:string,suggestion:string,evidence:object)=>findings.push({...common,firstSeen:new Date().toISOString(),fingerprint:route+'|'+ruleId,ruleId,title,severity,category,suggestion,evidence});
    const result=await new AxeBuilder({page}).analyze();
    for(const v of result.violations)add('axe/'+v.id,v.description,v.impact==='critical'?'critical':v.impact==='serious'?'major':'minor','a11y',v.help,{count:v.nodes.length,selector:v.nodes.flatMap(n=>n.target).join(', ')});
    if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2))add('apt/horizontal-overflow','Whole-page horizontal overflow','major','ux','Review narrow viewport containment; distinguish intentionally scrollable tables.',{count:1});
    await page.screenshot({path:path.join(root,'screens',`${index}.png`),scale:'css'});
    pages.push({...common,title:await page.title(),status:response?.status(),depth:0,path:[],loadMs:Date.now()-started,elements:elements.length,findings:findings.filter(f=>f.url===url).length});
  }
  for(const [name,data]of [['findings',findings],['inventory',inventory],['pages',pages]] as const)await writeFile(path.join(root,name+'.json'),JSON.stringify(data,null,2));
  await writeFile(path.join(root,'summary.md'),`# Toolbox audit candidates\n\n${pages.length} seeded pages; ${findings.length} automated candidates. Depth zero means direct seeds, not minimum user clicks. Locator uniqueness is not verified. Review candidates before claiming defects or APT alignment.\n`);
  await info.attach('audit-summary',{body:JSON.stringify({pages:pages.length,candidates:findings.length,review:'required'}),contentType:'application/json'});
});
