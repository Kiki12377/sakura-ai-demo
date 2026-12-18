import {run,all,get,put,reset,search,prompts,changes,nodes,flows,risks,redact} from './engine.js'
import {categories} from './data.js'
import {cases,test} from './cases.js'

export function createService({online,docs,readDoc}){
const enabled=Boolean(online)
let sessions=new Map()
function data(){
 const runs=all('runs')
 return {enabled,prompts,changes,nodes,flows,risks,categories,cases,kb:all('kb'),logs:all('logs'),products:all('products'),tickets:all('tickets'),refunds:all('refunds'),docs,runs:runs.slice(-20),counts:['products','orders','shipping','customers','refunds','tickets'].map(k=>all(k).length)}
}
async function action(b){
 switch(b.op){
 case 'data':return data()
 case 'reset':reset();sessions.clear();break
 case 'doc':if(data().docs.includes(b.file))return readDoc(b.file);throw Error()
 case 'search':return search(b.q)
 case 'save':{
 const k=b.k,old=get('kb',k.id)
 if(!categories.includes(k.cat)||['q','a','scope','keys','date','cn'].some(f=>!k[f]?.trim())||!/^\d{4}-\d\d-\d\d$/.test(k.date)||old&&old.version!==k.version)throw Error()
 put('kb',{...k,id:old?.id||'KB'+(101+all('kb').length),version:(old?.version||0)+1});break}
 case 'test':for(const v of b.versions)test(v,b.only);break
 case 'rate':{const t=get('logs',b.id);if(![1,-1].includes(b.rate))throw Error();put('logs',{...t,rate:b.rate});break}
 case 'chat':{
 if(!b.q.trim()||b.q.length>500)throw Error()
 const time=Date.now(),s=sessions.get(b.session),{trace:t,next}=run(b.q,s?.expires>time?s.next:{})
 t.mode='rules'
 if(enabled&&t.source&&t.status==='answered'){
 try{t.a=await online(t);t.mode='LLM'}
 catch(e){Object.assign(t,run(b.q,{},3,e.name==='TimeoutError'?'timeout':e.message==='unsafe'?'unsafe':'api').trace,{mode:'fallback'})}
 }
 sessions.set(b.session,{next,expires:time+300000})
 put('logs',{...t,session:b.session,id:crypto.randomUUID(),time:new Date().toISOString(),ms:Math.round(Math.max(t.ms,Date.now()-time)*100)/100});break}
 default:throw Error()
 }
 return data()
}
return action
}
