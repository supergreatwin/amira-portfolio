import {cms,isEditor,node} from './cms-core.js';
import {articles,validateSelection,resolveSelection,articlePlacement} from './writing-model.mjs';

const root=document.querySelector('[data-writing-editor]');
const ar=document.documentElement.lang==='ar';
const say=(en,arabic)=>ar?arabic:en;
let loaded=false,busy=false,revision=null;
async function load() {
  const body=root.querySelector('[data-writing-editor-body]');
  body.textContent=say('Loading articles…','جارٍ تحميل المقالات…');
  const {data:auth,error:authError}=await cms.auth.getUser();
  if(authError || !isEditor(auth?.user))throw Error(say('Sign in to the Editorial Desk first.','سجّلي الدخول إلى المكتب التحريري أولًا.'));
  const {data,error}=await cms.from('cms_sections').select('body_en,updated_at').eq('key','writing_features').single();
  if(error)throw error;
  const selection=resolveSelection(data.body_en);
  revision=data.updated_at;
  const form=node('form'), note=node('p','ed-muted',say('Choose which articles appear in Articles and set their order. Unchecked articles remain in All Writings below. Saving updates both languages.','اختاري المقالات التي تظهر في قسم المقالات وحددي ترتيبها. تبقى المقالات الأخرى ضمن جميع الكتابات أدناه. يُحدّث الحفظ اللغتين.'));
  form.append(note);
  articles.forEach((article,index)=>{
    const setting=selection.articles.find(row=>row.id===article.id);
    const row=node('div','writing-feature-row'),label=node('label','ed-check'),check=node('input');
    check.type='checkbox';check.name=article.id+'-featured';check.checked=!!(setting?.featured || setting?.inArticles);
    const title=node('span','',article.title);title.lang='en';title.dir='ltr';label.append(check,title);
    const field=node('div','ed-field'),orderLabel=node('label','',say('Display order','ترتيب العرض')),order=node('input');
    order.id='writing-order-'+article.id;orderLabel.htmlFor=order.id;
    order.type='number';order.min='0';order.max='9999';order.step='1';order.required=true;order.name=article.id+'-order';order.value=String(setting?.order ?? index+1);
    field.append(orderLabel,order);row.append(label,field);form.append(row);
  });
  const actions=node('div','ed-actions'),save=node('button','ed-button',say('Save article placement','حفظ ترتيب المقالات')),preview=node('a','ed-button ghost',say('View Writing page ↗','عرض صفحة الكتابات ↗'));
  save.type='submit';preview.href='writing.html';preview.target='_blank';preview.rel='noopener';
  const status=node('p','ed-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  actions.append(save,preview);form.append(actions,status);
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy || !form.reportValidity())return;
    busy=true;save.disabled=true;
    const controls=Array.from(form.querySelectorAll('input'));controls.forEach(input=>input.disabled=true);
    status.textContent=say('Saving…','جارٍ الحفظ…');
    try {
      const {data:current,error:currentError}=await cms.auth.getUser();
      if(currentError || !isEditor(current?.user))throw Error(say('Sign in again before saving.','سجّلي الدخول مجددًا قبل الحفظ.'));
      const value=validateSelection({version:1,articles:articles.map(article=>articlePlacement(
        article,form.elements.namedItem(article.id+'-featured').checked,Number(form.elements.namedItem(article.id+'-order').value)
      ))});
      const {data:saved,error:saveError}=await cms.from('cms_sections').update({body_en:JSON.stringify(value),enabled:true,updated_by:current.user.id,updated_at:new Date().toISOString()}).eq('key','writing_features').eq('updated_at',revision).select('updated_at').single();
      if(saveError)throw Error(say('Could not save. Reopen this panel to reload the latest settings, then try again.','تعذّر الحفظ. أغلقي اللوحة وافتحيها لتحميل أحدث الإعدادات، ثم حاولي مجددًا.'));
      revision=saved.updated_at;
      status.textContent=say('Article placement saved for both languages.','تم حفظ ترتيب المقالات باللغتين.');
    } catch(error) {status.textContent=error.message;loaded=false;}
    finally {busy=false;save.disabled=false;controls.forEach(input=>input.disabled=false);}
  });
  body.replaceChildren(form);loaded=true;
}
root?.addEventListener('toggle',()=>{
  if(root.open && !loaded && !busy) {
    busy=true;
    void load().catch(error=>{root.querySelector('[data-writing-editor-body]').textContent=error.message;}).finally(()=>{busy=false;});
  }
});
