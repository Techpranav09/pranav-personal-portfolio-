const menu=document.querySelector(".menu"),nav=document.querySelector(".nav");
menu?.addEventListener("click",()=>nav.classList.toggle("open"));
addEventListener("scroll",()=>{const m=document.documentElement.scrollHeight-innerHeight;document.querySelector(".progress").style.width=(m?scrollY/m*100:0)+"%"});
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
async function load(){
 const box=document.querySelector("#projects-grid");
 try{const r=await fetch("/api/projects"),d=await r.json();
 box.innerHTML=d.projects.map((p,i)=>`<article class="project"><small>0${i+1} / PROJECT</small><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><div class="chips">${(p.tech||[]).map(t=>`<span>${esc(t)}</span>`).join("")}</div><div class="project-links"><a href="${p.github||"https://github.com/"}" target="_blank">GitHub ↗</a></div></article>`).join("");
 }catch(e){box.textContent="Start the Node.js server to load projects."}
}
load();
document.querySelector("#contact-form").addEventListener("submit",async e=>{
 e.preventDefault();const s=document.querySelector("#status");s.textContent="Sending...";
 try{const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
 const d=await r.json();s.textContent=d.message;if(d.success)e.target.reset();
 }catch(x){s.textContent="Server connection failed. Please try again."}
});