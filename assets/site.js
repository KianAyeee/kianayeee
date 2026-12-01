/* ---- lab inspector ---- */
const H={
  kali:{k:"192.168.56.101 · attacker",n:"Kali Linux",t:"Where every engagement starts.",l:["Nmap 7.99","searchsploit","Netcat","Metasploit 6.5"]},
  msf2:{k:"192.168.56.102 · target",n:"Metasploitable 2",t:"Intentionally vulnerable Linux VM.",l:["<b>21/tcp vsftpd 2.3.4 · rooted</b>","22/tcp ssh","…21 more open ports","Report 002 covers the rest"],go:true},
  ad:{k:"planned",n:"Windows / AD",t:"Next addition to the lab, for Windows and domain attacks.",l:["Not built yet"]}
};
const hosts=[...document.querySelectorAll(".host")], ins=document.getElementById("inspect");
function pick(id){
  hosts.forEach(h=>h.setAttribute("aria-pressed",h.dataset.h===id));
  document.querySelectorAll(".wire[id]").forEach(w=>w.classList.toggle("active",w.id==="w-"+id));
  const h=H[id];
  ins.innerHTML=`<div class="k">${h.k}</div><h2>${h.n}</h2><p class="muted" style="margin:0">${h.t}</p><ul>${h.l.map(x=>`<li>${x}</li>`).join("")}</ul>${h.go?'<a class="go" href="#work">See report 001</a>':""}`;
}
hosts.forEach(h=>{h.onclick=()=>pick(h.dataset.h);h.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick(h.dataset.h);}}});
pick("msf2");

/* ---- toast + copy ---- */
const toast=document.getElementById("toast");
function say(m){toast.textContent=m;toast.classList.add("on");clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove("on"),2200);}
async function copyEmail(){try{await navigator.clipboard.writeText("work.kianayeee@gmail.com");say("Email address copied");}catch{say("Copy failed. The address is work.kianayeee@gmail.com");}}
document.querySelectorAll("[data-copy]").forEach(b=>b.onclick=copyEmail);

/* ---- command palette ---- */
const CMDS=[
  {g:"Go to",n:"Work",h:"Reports",run:()=>location.hash="work"},
  {g:"Go to",n:"Background",h:"Skills and qualifications",run:()=>location.hash="about"},
  {g:"Go to",n:"Contact",h:"Email and profiles",run:()=>location.hash="contact"},
  {g:"Reports",n:"Open report 001",h:"vsftpd · PDF",run:()=>location.href="reports/metasploitable2-port21-ftp-report.pdf"},
  {g:"Lab",n:"Show Kali Linux",h:"attacker",run:()=>{location.hash="main";pick("kali")}},
  {g:"Lab",n:"Show Metasploitable 2",h:"target",run:()=>{location.hash="main";pick("msf2")}},
  {g:"Lab",n:"Show Windows / AD",h:"planned",run:()=>{location.hash="main";pick("ad")}},
  {g:"Extras",n:"Open terminal",h:"or press `",run:()=>openTerm()},
  {g:"Contact",n:"Email Kian",h:"opens your mail app",run:()=>location.href="mailto:work.kianayeee@gmail.com"},
  {g:"Contact",n:"Copy email address",h:"work.kianayeee@gmail.com",run:copyEmail},
  {g:"Profiles",n:"LinkedIn",h:"opens linkedin.com",run:()=>open("https://www.linkedin.com/in/kianharrison")},
  {g:"Profiles",n:"GitHub",h:"opens github.com",run:()=>open("https://github.com/KianAyeee")},
  {g:"Profiles",n:"TryHackMe",h:"opens tryhackme.com",run:()=>open("https://tryhackme.com/p/KianAyeee")}
];
const pal=document.getElementById("pal"), q=document.getElementById("q"), list=document.getElementById("list");
let view=[], sel=0;
function render(){
  const s=q.value.trim().toLowerCase();
  view=CMDS.filter(c=>(c.n+" "+c.h+" "+c.g).toLowerCase().includes(s));
  sel=Math.min(sel,Math.max(0,view.length-1));
  if(!view.length){list.innerHTML=`<li class="pal-empty">Nothing matches “${q.value.replace(/[<>&]/g,"")}”. Try “report”, “lab” or “email”.</li>`;q.removeAttribute("aria-activedescendant");return;}
  let last="",html="";
  view.forEach((c,i)=>{ if(c.g!==last){html+=`<li class="grp" role="presentation">${c.g}</li>`;last=c.g;}
    html+=`<li role="option" id="o${i}" data-i="${i}" aria-selected="${i===sel}"><span>${c.n}</span><span>${c.h}</span></li>`;});
  list.innerHTML=html; q.setAttribute("aria-activedescendant","o"+sel);
  list.querySelector('[aria-selected="true"]')?.scrollIntoView({block:"nearest"});
}
function openPal(){q.value="";sel=0;render();pal.showModal();q.focus();}
function run(i){const c=view[i];if(!c)return;pal.close();c.run();}
document.getElementById("openPal").onclick=openPal;
q.oninput=()=>{sel=0;render();};
q.onkeydown=e=>{
  if(e.key==="ArrowDown"){e.preventDefault();sel=(sel+1)%Math.max(1,view.length);render();}
  if(e.key==="ArrowUp"){e.preventDefault();sel=(sel-1+view.length)%Math.max(1,view.length);render();}
  if(e.key==="Enter"){e.preventDefault();run(sel);}
};
list.onclick=e=>{const o=e.target.closest("[role=option]");if(o)run(+o.dataset.i);};
list.onmousemove=e=>{const o=e.target.closest("[role=option]");if(o&&+o.dataset.i!==sel){sel=+o.dataset.i;render();}};
pal.onclick=e=>{if(e.target===pal)pal.close();};
document.addEventListener("keydown",e=>{
  const typing=/INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if((e.key==="k"&&(e.ctrlKey||e.metaKey))||(e.key==="/"&&!typing&&!pal.open)){e.preventDefault();if(term.classList.contains("open"))closeTerm(false);openPal();}
});

/* ---- terminal easter egg ---- */
const EMAIL="work.kianayeee@gmail.com";
const term=document.getElementById("term"), back=document.getElementById("termBack"), tout=document.getElementById("termOut"), tin=document.getElementById("termInput");
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
let lastFocus=null, booted=false, hist=[], hi=0;
const esc=s=>s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const print=html=>{tout.insertAdjacentHTML("beforeend",html+"\n");tout.scrollTop=tout.scrollHeight;};
const SECTIONS={about:"about",background:"about",certs:"about",lab:"top",labs:"top",home:"top",work:"work",reports:"work",contact:"contact"};
function goSec(id){closeTerm(false); if(id==="top") scrollTo({top:0,behavior:reduce?"auto":"smooth"}); else document.getElementById(id).scrollIntoView({behavior:reduce?"auto":"smooth"});}
const HOSTALIAS={kali:"kali","kali-linux":"kali",msf2:"msf2",metasploitable:"msf2",metasploitable2:"msf2",ad:"ad","windows-ad":"ad",windows:"ad"};
const CMD={
  help:()=>`<span class="h">available commands</span>
  whoami          who runs this lab
  ls              list files
  cat &lt;file&gt;      read a file (try: cat about.txt)
  ifconfig        lab network
  nmap            scan the lab target
  inspect &lt;host&gt;  show a machine on the map (kali, msf2, ad)
  certs           completed certifications
  contact         how to reach me
  goto &lt;sec&gt;      jump to: lab, work, about, contact
  clear / exit`,
  whoami:()=>"kian harrison · aspiring penetration tester · melbourne, au",
  ls:()=>`about.txt  labs/  reports/  certs.txt  contact.txt`,
  "ls labs":()=>`kali-linux/  metasploitable2/  windows-ad/ <span class="m">(planned)</span>`,
  "ls reports":()=>`001-msf2-vsftpd-port21.pdf  002-msf2-remaining-services.draft`,
  "cat about.txt":()=>"Networking background. I start with how traffic moves: what's listening,\nwhat talks to what, and where trust is assumed. Pentesting first,\nred teaming later.",
  "cat certs.txt":()=>CMD.certs(),
  "cat contact.txt":()=>CMD.contact(),
  "cat reports/001-msf2-vsftpd-port21.pdf":()=>{setTimeout(()=>location.href="reports/metasploitable2-port21-ftp-report.pdf",400);return `<span class="m">binary file, opening it in your browser instead…</span>`;},
  ifconfig:()=>`vboxnet0: host-only  inet 192.168.56.0/24
  kali      192.168.56.101   <span class="m">attacker</span>
  msf2      192.168.56.102   <span class="m">target</span>
  default route: <span class="p">none</span> <span class="m">(isolated, no internet)</span>`,
  nmap:()=>`Starting Nmap ( https://nmap.org )
Nmap scan report for 192.168.56.102
PORT   STATE SERVICE VERSION
21/tcp open  ftp     vsftpd 2.3.4   <span class="p">← see report 001</span>
<span class="m">… 22 more open ports, saved for report 002</span>`,
  certs:()=>`<span class="g">[done]</span> 2026  Pre Security · TryHackMe
<span class="g">[done]</span> 2026  Introduction to Cyber Security · Cisco
<span class="g">[done]</span> 2020  Cert IV Leadership &amp; Management · William Angliss TAFE
<span class="g">[done]</span> 2018  Cert IV Information Technology · Chisholm TAFE
<span class="g">[done]</span> 2018  Cert II Computer Assembly &amp; Repair · Chisholm TAFE
<span class="p">[ .. ]</span>       Cyber Security 101 (SEC1) · TryHackMe`,
  contact:()=>`email     <a href="mailto:${EMAIL}">${EMAIL}</a>
linkedin  <a href="https://www.linkedin.com/in/kianharrison/" target="_blank" rel="noopener">/in/kianharrison</a>
github    <a href="https://github.com/KianAyeee" target="_blank" rel="noopener">KianAyeee</a>
thm       <a href="https://tryhackme.com/p/KianAyeee" target="_blank" rel="noopener">KianAyeee</a>`,
  sudo:()=>"kian is not in the sudoers file. This incident will be reported. (In a client-style PDF, naturally.)",
  clear:()=>{tout.innerHTML="";return null;},
  exit:()=>{closeTerm();return null;}
};
CMD["sudo su"]=CMD.sudo;
function runCmd(raw){
  const cmd=raw.trim().replace(/\s+/g," ");
  print(`<span class="p">kian@lab:~$</span> <span class="c">${esc(cmd)}</span>`);
  if(!cmd) return;
  hist.push(cmd); hi=hist.length;
  const lc=cmd.toLowerCase(); let r;
  if(CMD[lc]) r=CMD[lc]();
  else if(lc.startsWith("nmap")) r=CMD.nmap();
  else if(lc.startsWith("sudo")) r=CMD.sudo();
  else if(lc.startsWith("goto ")||lc.startsWith("cd ")){
    const t=lc.split(" ")[1].replace(/\/$/,"");
    if(SECTIONS[t]){goSec(SECTIONS[t]);return;} r=`no such section: ${esc(t)}. Try <span class="c">goto lab</span>, work, about or contact`;
  }
  else if(lc.startsWith("inspect ")||lc.startsWith("ssh ")){
    const h=HOSTALIAS[lc.split(" ")[1]];
    if(h){pick(h);goSec("top");return;} r=`unknown host: ${esc(cmd.split(" ")[1])}. Hosts: kali, msf2, ad`;
  }
  else if(lc.startsWith("cat ")) r=`cat: ${esc(cmd.slice(4))}: No such file or directory`;
  else r=`${esc(cmd.split(" ")[0])}: command not found. Try <span class="c">help</span>`;
  if(r) print(r);
}
function openTerm(){
  lastFocus=document.activeElement;
  term.classList.add("open"); back.classList.add("open");
  if(!booted){print(`<span class="m">Last login: from 192.168.56.1 · this shell only knows about this site</span>\nType <span class="c">help</span> to see commands.`);booted=true;}
  tin.focus();
}
function closeTerm(restore=true){term.classList.remove("open");back.classList.remove("open");if(restore&&lastFocus)lastFocus.focus();}
document.getElementById("termForm").addEventListener("submit",e=>{e.preventDefault();const v=tin.value;tin.value="";runCmd(v);});
tin.addEventListener("keydown",e=>{
  if(e.key==="ArrowUp"&&hi>0){tin.value=hist[--hi];e.preventDefault();}
  else if(e.key==="ArrowDown"){hi=Math.min(hist.length,hi+1);tin.value=hist[hi]||"";e.preventDefault();}
  else if(e.key==="Tab"){e.preventDefault();const words=[...Object.keys(CMD),"goto ","inspect "];const m=words.filter(k=>k.startsWith(tin.value.toLowerCase()));if(m.length===1)tin.value=m[0];}
});
document.getElementById("termOpen").addEventListener("click",openTerm);
document.getElementById("termClose").addEventListener("click",()=>closeTerm());
back.addEventListener("click",()=>closeTerm());
document.addEventListener("keydown",e=>{
  if(pal.open) return;
  const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)||document.activeElement.isContentEditable;
  if((e.key==="`"||e.key==="~")&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();term.classList.contains("open")?closeTerm():openTerm();}
  else if(e.key==="Escape"&&term.classList.contains("open")) closeTerm();
  else if(e.key==="Tab"&&term.classList.contains("open")&&document.activeElement!==tin){e.preventDefault();tin.focus();}
});
