import { test as base, expect, type Page, type TestInfo } from '@playwright/test';
export { expect };
export const test=base.extend({
  context:async({context,baseURL,colorScheme},use)=>{
    await context.addInitScript(light=>{
      document.addEventListener('DOMContentLoaded',()=>document.documentElement.classList.toggle('light',light));
    },colorScheme==='light');
    await context.route('**/*',route=>{
      const r=route.request(), u=new URL(r.url());
      if(u.origin!==baseURL || r.method()!=='GET' || u.pathname.startsWith('/api/'))return route.abort();
      return route.continue();
    });
    await use(context);
  },
});
export const details=(id:string,task:string)=>({annotation:[{type:'test-id',description:id},{type:'surface',description:'toolbox-reference'},{type:'task',description:task},{type:'environment',description:'sandbox'}]});
export class Journey {
  clicks=0; started=Date.now(); steps:string[]=[];
  async click(label:string,action:()=>Promise<unknown>){await test.step(label,action);this.clicks++;this.steps.push(label);}
  async record(info:TestInfo){await info.attach('task-metrics.json',{body:JSON.stringify({schemaVersion:1,testId:info.annotations.find(a=>a.type==='test-id')?.description,project:info.project.name,clicks:this.clicks,durationMs:Date.now()-this.started,steps:this.steps,complete:true,optimality:'not-assessed'}),contentType:'application/json'});}
}
export async function openHosted(page:Page){
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Methods',exact:true})).toBeVisible();
  const title=page.getByText('Accept Hosted',{exact:true});
  await expect(title).toHaveCount(1);
  const card=title.locator('xpath=ancestor::div[.//button[normalize-space()="Overview"]][1]');
  const button=card.getByRole('button',{name:'Overview',exact:true});
  await expect(button).toHaveCount(1);
  return button;
}
