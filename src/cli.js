#!/usr/bin/env node
import {generateWorksheet} from './index.js';
const args=process.argv.slice(2);
if(args.includes('--help')) {
  console.log('openmath-tr [--grade 5–8] [--count 1–100] [--difficulty 1–3] [--language tr|en] [--seed integer] [--topic topic] [--json]');
} else {
  try {
    const options={}; let json=false;
    for(let i=0;i<args.length;i++){
      const key=args[i]; if(key==='--json'){json=true;continue;}
      if(!['--grade','--count','--difficulty','--language','--seed','--topic'].includes(key)||!args[i+1]||args[i+1].startsWith('--')) throw new Error('Invalid argument: '+key);
      let name=key.slice(2), val=args[++i]; options[name]=['grade','count','difficulty','seed'].includes(name)?Number(val):val;
    }
    const q=generateWorksheet(options);
    if(json) console.log(JSON.stringify(q,null,2));
    else {
      q.forEach((x,i)=>console.log((i+1)+'. '+x.prompt));
      console.log('\n'+(options.language==='en'?'Answer key':'Cevap anahtarı'));
      q.forEach((x,i)=>console.log((i+1)+'. '+x.answer+'\n   '+x.steps.join('\n   ')));
    }
  }catch(e){console.error(e.message);process.exitCode=1;}
}
