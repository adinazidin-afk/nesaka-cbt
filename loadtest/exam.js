import http from 'k6/http';
import {check,sleep} from 'k6';
import {SharedArray} from 'k6/data';
import {Rate} from 'k6/metrics';
import exec from 'k6/execution';

const base=__ENV.STAGING_API_URL;
const origin=__ENV.STAGING_ORIGIN;
const subject=__ENV.STAGING_SUBJECT_ID;
const token=__ENV.STAGING_EXAM_TOKEN;
const n=Number(__ENV.VUS||1050);
if(__ENV.ALLOW_STAGING_TEST!=='YES'||!base||!origin||!subject||!token||!/^https:\/\/[a-z0-9.-]+\.supabase\.co\/functions\/v1\/cbt-exam-api$/.test(base)||base.includes('nvnqwzrkgwaihheqfrpi')||/nesaka-cbt-adinazidin-8672\.vercel\.app|nesaka-cbt\.vercel\.app/.test(origin)||!Number.isInteger(n)||n<1||n>1500)throw Error('Dedicated staging only; production explicitly blocked');
const users=new SharedArray('synthetic participants',()=>JSON.parse(open('./participants.json')));
if(users.length<n||new Set(users).size!==users.length||users.some(x=>typeof x!=='string'||!/^LOADTEST-[0-9]{4}$/.test(x)))throw Error('Unique synthetic participants required');
const loginOK=new Rate('login_success'),saveOK=new Rate('save_success'),submitOK=new Rate('submit_success'),guardOK=new Rate('guard_success');
export const options={scenarios:{exam:{executor:'per-vu-iterations',vus:n,iterations:1,maxDuration:'15m'}},thresholds:{http_req_failed:['rate<0.001'], 'http_req_duration{action:start-token}':['p(95)<3000'],login_success:['rate==1'],save_success:['rate==1'],submit_success:['rate==1'],guard_success:['rate==1'],checks:['rate==1']}};
function api(action,payload,session=''){const r=http.post(base,JSON.stringify({action,login_token:session,...payload}),{headers:{'Content-Type':'application/json',Origin:origin},tags:{action},timeout:'30s'});let d={};try{d=r.json()}catch{}return {r,d};}
export default function(){
 const number=users[exec.vu.idInTest-1];
 const a=api('start-token',{exam_number:number,subject_id:subject,exam_token:token});
 const logged=a.r.status===200&&!!a.d.login_token&&Array.isArray(a.d.questions)&&a.d.questions.length>0&&a.d.status==='in_progress';
 loginOK.add(logged);check(a,{'login and question package valid':()=>logged});if(!logged){saveOK.add(false);submitOK.add(false);guardOK.add(false);return}
 const sess=a.d.login_token;
 let saved=true;
 for(const q of a.d.questions.slice(0,5)){
  const answer=q.question_type==='essay'?'Synthetic load test answer':Object.keys(q.options||{}).find(k=>['A','B','C','D','E'].includes(k))||'A';
  const s=api('save',{subject_id:subject,question_id:q.id,answer,doubt:false},sess);
  saved=check(s,{'answer confirmed':v=>v.r.status===200&&v.d.ok===true})&&saved;
  sleep(0.2+Math.random());
 }
 saveOK.add(saved);
 const g=api('guard-state',{subject_id:subject},sess);
 guardOK.add(check(g,{'guard state valid':v=>v.r.status===200&&v.d.status==='in_progress'}));
 const b=api('submit',{subject_id:subject},sess);
 submitOK.add(check(b,{'submission confirmed':v=>v.r.status===200&&v.d.status==='submitted'&&!!v.d.receipt}));
}
