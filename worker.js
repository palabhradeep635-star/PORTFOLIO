const profiles = {
  leetcode: "https://leetcode.com/u/abhradeep06/",
  codeforces: "https://codeforces.com/profile/Abhradeep_06",
  github: "https://github.com/palabhradeep635-star"
};
async function json(url, init = {}) {
  const response = await fetch(url, {...init, signal: AbortSignal.timeout(8000)});
  if (!response.ok) throw new Error("Upstream unavailable");
  return response.json();
}
const count = n => { if (!Number.isInteger(n) || n < 0) throw new Error("Invalid count"); return n; };
async function load(key) {
  if (key === "leetcode") {
    const data = await json("https://leetcode.com/graphql", {method:"POST",headers:{"Content-Type":"application/json","Referer":"https://leetcode.com/"},body:JSON.stringify({query:"query($username:String!){matchedUser(username:$username){submitStatsGlobal{acSubmissionNum{difficulty count}}}}",variables:{username:"abhradeep06"}})});
    return count(data.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum?.find(x=>x.difficulty==="All")?.count);
  }
  if (key === "codeforces") {
    const solved = new Set();
    for (let from=1; ;from+=1000) {
      const data=await json("https://codeforces.com/api/user.status?handle=Abhradeep_06&from="+from+"&count=1000");
      if(data.status!=="OK" || !Array.isArray(data.result)) throw new Error("Invalid submissions");
      for(const s of data.result) if(s.verdict==="OK" && s.problem?.contestId!=null && s.problem?.index) solved.add(s.problem.contestId+":"+s.problem.index);
      if(data.result.length<1000) return solved.size;
      if(from>=9001) throw new Error("Incomplete submission history");
    }
  }
  const data=await json("https://api.github.com/users/palabhradeep635-star",{headers:{"User-Agent":"Portfolio-Stats","Accept":"application/vnd.github+json"}});
  return count(data.public_repos);
}
export default {
  async fetch(request,env,ctx) {
    const url=new URL(request.url);
    if(url.pathname==="/api/contact"){
 const reply=(body,status)=>Response.json(body,{status});
 if(request.method!=="POST")return reply({error:"Method not allowed"},405);
 const missing=["RESEND_API_KEY","CONTACT_TO","CONTACT_FROM"].filter(k=>!env[k]); if(missing.length){console.error("Contact configuration missing:",missing.join(", "));return reply({error:"Email service unavailable",code:"CONTACT_NOT_CONFIGURED"},503);}
 try{const raw=await request.text();if(raw.length>20000)return reply({error:"Message too large"},413);const p=JSON.parse(raw);const name=String(p.name||"").trim(),email=String(p.email||"").trim(),message=String(p.message||"").trim(),subject=String(p.subject||"Portfolio inquiry").trim();if(!name||name.length>120||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||message.length<10||message.length>5000||subject.length>200)return reply({error:"Invalid message"},400);
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:env.CONTACT_FROM,to:[env.CONTACT_TO],reply_to:email,subject,text:name+" ("+email+")\n\n"+message}),signal:AbortSignal.timeout(9000)});
 if(!response.ok){console.error("Resend rejected contact request",response.status);return reply({error:"Email service unavailable",code:"EMAIL_PROVIDER_REJECTED"},502);} return reply({delivered:true},200);
 }catch(e){console.error("Contact request failed",e?.name||"Error");return reply({error:"Unable to send",code:"CONTACT_REQUEST_FAILED"},502)}
 }
 if(url.pathname!=="/api/coding-summary") return env.ASSETS.fetch(request);
    const results=await Promise.all(Object.keys(profiles).map(async key=>{
      const cacheKey=new Request(url.origin+"/api/coding-cache/"+key);
      const cache=caches.default;
      const previous=await cache.match(cacheKey);
      const old=previous?await previous.json():null;
      if(old && Date.now()-Date.parse(old.updatedAt)<1800000) return [key,old];
      try {
        const value={count:await load(key),updatedAt:new Date().toISOString(),status:"live"};
        ctx.waitUntil(cache.put(cacheKey,new Response(JSON.stringify(value),{headers:{"Cache-Control":"public, max-age=86400"}})));
        return [key,value];
      } catch {
        return [key,old?{...old,status:"stale"}:{count:null,status:"unavailable"}];
      }
    }));
    return Response.json(Object.fromEntries(results),{headers:{"Cache-Control":"no-store"}});
  }
};
