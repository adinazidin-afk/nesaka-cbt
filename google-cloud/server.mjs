import http from 'node:http';
import pg from 'pg';
const required=['PGHOST','PGDATABASE','PGUSER','PGPASSWORD'];
for(const key of required) if(!process.env[key]) throw new Error('Missing database configuration: '+key);
const pool=new pg.Pool({host:process.env.PGHOST,port:5432,database:process.env.PGDATABASE,user:process.env.PGUSER,password:process.env.PGPASSWORD,max:5,connectionTimeoutMillis:3000,idleTimeoutMillis:30000,statement_timeout:3000});
pool.on('error',()=>console.error('Idle database connection failed'));
const server=http.createServer(async(req,res)=>{
 res.setHeader('Content-Type','application/json; charset=utf-8');
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 const send=(status,data)=>{res.writeHead(status);res.end(JSON.stringify(data))};
 if(req.method!=='GET')return send(405,{error:'Method not allowed'});
 if(req.url==='/healthz')return send(200,{ok:true});
 if(req.url==='/readyz'){
  try{await pool.query('SELECT 1');return send(200,{ready:true})}
  catch{console.error('Database readiness check failed');return send(503,{ready:false})}
 }
 return send(404,{error:'Not found'});
});
server.listen(Number(process.env.PORT||8080),'0.0.0.0');
process.on('SIGTERM',()=>{server.close(()=>pool.end().finally(()=>process.exit(0)));setTimeout(()=>process.exit(1),8000).unref()});
