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
