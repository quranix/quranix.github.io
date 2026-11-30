const COLLECTIONS = [
  ["bukhari", "Sahih al-Bukhari", "BUKHARI_DB"],
  ["muslim", "Sahih Muslim", "MUSLIM_DB"],
  ["abudawud", "Sunan Abi Dawud", "ABUDAWUD_DB"],
  ["tirmidhi", "Jami at-Tirmidhi", "TIRMIDHI_DB"],
  ["nasai", "Sunan an-Nasa'i", "NASAI_DB"],
  ["ibnmajah", "Sunan Ibn Majah", "IBNMAJAH_DB"],
];
const corsHeaders = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...corsHeaders}});}
function getCollection(id){return COLLECTIONS.find(([key])=>key===id);}
function getDatabase(env,item){return env[item[2]]||null;}
function validatePagination(url){
 const page=Number(url.searchParams.get("page")||1),limit=Number(url.searchParams.get("limit")||20);
 if(!Number.isInteger(page)||page<1||page>1000000)throw new Error("page must be an integer between 1 and 1000000");
 if(!Number.isInteger(limit)||limit<1||limit>100)throw new Error("limit must be an integer between 1 and 100");
 return {page,limit};
}
async function pagedQuery(env,selected,whereSql,values,page,limit){
 const counts=[];
 for(const item of selected){
  const db=getDatabase(env,item);if(!db)throw new Error("D1 binding is missing: "+item[2]);
  const row=await db.prepare("SELECT COUNT(*) AS total FROM hadith"+whereSql).bind(...values).first();
  counts.push(Number(row?.total||0));
 }
 const total=counts.reduce((a,b)=>a+b,0);let skip=(page-1)*limit,remaining=limit;const results=[];
 for(let i=0;i<selected.length&&remaining>0;i++){
  if(skip>=counts[i]){skip-=counts[i];continue;}
  const take=Math.min(remaining,counts[i]-skip),db=getDatabase(env,selected[i]);
  const rows=await db.prepare("SELECT data FROM hadith"+whereSql+" ORDER BY hadithnumber,id LIMIT ? OFFSET ?").bind(...values,take,skip).all();
  for(const row of rows.results||[])results.push(JSON.parse(row.data));
  remaining-=(rows.results||[]).length;skip=0;
 }
 return {page,limit,total,results};
}
function selectedCollections(id){if(!id)return COLLECTIONS;const item=getCollection(id);if(!item)throw new Error("Unknown collection");return [item];}
export default {
 async fetch(request,env){
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:corsHeaders});
  if(request.method!=="GET")return json({detail:"Method not allowed"},405);
  const url=new URL(request.url),path=url.pathname.replace(/\/+$/,"")||"/";
  try{
   if(path==="/" && env.ASSETS)return env.ASSETS.fetch(request);\n   if(path==="/")return json({name:"Quranix Hadith API",version:"1.0.0-cloudflare",docs:"https://github.com/quranix/quranix.github.io/tree/feature/hadith-api/hadith-api/cloudflare",health:"/health"});
   if(path==="/health"){
    const missing=COLLECTIONS.filter(item=>!getDatabase(env,item)).map(item=>item[2]);
    return json({status:missing.length?"needs_configuration":"ok",database_bindings_configured:6-missing.length,expected_databases:6,missing_bindings:missing});
   }
   if(path==="/collections"){
    const output=[];
    for(const item of COLLECTIONS){const db=getDatabase(env,item);if(!db)throw new Error("D1 binding is missing: "+item[2]);const row=await db.prepare("SELECT COUNT(*) AS total FROM hadith").first();output.push({id:item[0],name:item[1],published_hadith:Number(row?.total||0)});}
    return json(output);
   }
   const match=path.match(/^\/hadith\/([^/]+)\/(\d+)(\/grades)?$/);
   if(match){
    const item=getCollection(match[1]);if(!item)return json({detail:"Collection not found"},404);
    const number=Number(match[2]);if(!Number.isSafeInteger(number))return json({detail:"Invalid hadith number"},400);
    const db=getDatabase(env,item);if(!db)throw new Error("D1 binding is missing: "+item[2]);
    const rows=await db.prepare("SELECT data FROM hadith WHERE hadithnumber=? ORDER BY id").bind(number).all();
    const records=(rows.results||[]).map(row=>JSON.parse(row.data));if(!records.length)return json({detail:"Hadith not found or not published"},404);
    if(match[3])return json({collection:item[0],hadithnumber:number,count:records.length,results:records.map(r=>({grades:r.grades||[],grades_all_versions:r.grades_all_versions||[],primary_grade_status:r.primary_grade_status??null,aggregate_grade_status:r.aggregate_grade_status??null}))});
    return json({collection:item[0],hadithnumber:number,count:records.length,results:records});
   }
   if(path==="/hadith"){
    const id=url.searchParams.get("collection"),selected=selectedCollections(id),{page,limit}=validatePagination(url);
    return json(await pagedQuery(env,selected,id?" WHERE collection = ?":"",id?[id]:[],page,limit));
   }
   if(path==="/search"){
    const q=url.searchParams.get("q")||"",language=url.searchParams.get("language")||"all",id=url.searchParams.get("collection");
    if(q.length<2||q.length>200)return json({detail:"q must contain 2 to 200 characters"},422);
    if(!["all","ar","bn","en"].includes(language))return json({detail:"language must be all, ar, bn, or en"},422);
    if(new TextEncoder().encode(q).length>50)return json({detail:"Search query exceeds D1's 50-byte LIKE-pattern limit"},422);
    const selected=selectedCollections(id),columns=language==="all"?["ar","bn","en"]:[language];
    const where="("+columns.map(c=>c+" LIKE ?").join(" OR ")+")",values=columns.map(()=>"%"+q+"%");
    const whereSql=" WHERE "+where+(id?" AND collection = ?":"");if(id)values.push(id);
    const {page,limit}=validatePagination(url),result=await pagedQuery(env,selected,whereSql,values,page,limit);
    return json({query:q,language,...result});
   }
   return json({detail:"Not found"},404);
  }catch(error){const message=String(error?.message||error);return json({detail:message},message==="Unknown collection"?400:503);}
 }
};
