import {cms} from './cms-core.js';
import {validateSelection,renderWriting} from './writing-model.mjs';

const root=document.querySelector('[data-writing-sections]');
if(root) {
  try {
    const {data,error}=await cms.from('cms_sections').select('body_en').eq('key','writing_features').eq('enabled',true).maybeSingle();
    if(error)throw error;
    // Keep every original link available if settings or the network are unavailable.
    if(data)root.innerHTML=renderWriting(validateSelection(data.body_en),document.documentElement.lang);
  } catch(error) {console.warn('Featured articles unavailable; showing the writing collection.',error.message);}
}
