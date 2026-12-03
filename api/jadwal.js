// Cache only the public, non-personal schedule; never cache student login or exam responses.
let cached=null, inflight=null;
const TTL=30000, STALE=120000;
const URL='https://nvnqwzrkgwaihheqfrpi.supabase.co/functions/v1/cbt-public-schedule';
async function load(){
  const r=await fetch(URL,{signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw new Error('Upstream '+r.status);
  const d=await r.json();
  if(!Array.isArray(d.subjects)||!Number.isFinite(d.studentCount)||!d.examReady)throw new Error('Invalid schedule');
  // Explicit public-field projection to prevent accidental leakage of new upstream fields.
  const keys=['id','code','name','duration_minutes','exam_date','exam_time','description','target_classes','target_religions'];
  const subjects=d.subjects.map(s=>Object.fromEntries(keys.filter(k=>k in s).map(k=>[k,s[k]])));
  const profile=d.profile?{school_name:d.profile.school_name,academic_year:d.profile.academic_year,kkm:d.profile.kkm}:null;
  return {at:Date.now(),data:{subjects,profile,studentCount:d.studentCount,activeStudentCount:d.activeStudentCount,syncedAt:d.syncedAt,examReady:true}};
}
module.exports=async function handler(req,res){
  if(req.method!=='GET'){res.setHeader('Allow','GET');res.setHeader('Cache-Control','no-store');return res.status(405).json({error:'Method not allowed'});}
  try{
    if(!cached||Date.now()-cached.at>=TTL){
      if(!inflight)inflight=load().then(v=>{cached=v;return v;}).finally(()=>{inflight=null;});
      await inflight;
    }
    res.setHeader('Cache-Control','public, max-age=10, s-maxage=30, stale-while-revalidate=60');
    res.setHeader('CDN-Cache-Control','public, s-maxage=30, stale-while-revalidate=60');
    return res.status(200).json(cached.data);
  }catch(e){
    if(cached&&Date.now()-cached.at<STALE){res.setHeader('Cache-Control','public, max-age=0, s-maxage=5');return res.status(200).json(cached.data);}
    res.setHeader('Cache-Control','no-store');return res.status(503).json({error:'Jadwal sementara tidak tersedia. Coba lagi.'});
  }
};
