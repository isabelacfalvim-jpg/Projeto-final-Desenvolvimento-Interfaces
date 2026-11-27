const H=[
    {n:"Homem de Ferro",t:"Vingadores",ad:"#FF4D4F",al:"#B3121A",f:"Tony Stark é um inventor bilionário que veste uma armadura de alta tecnologia."},
    {n:"Capitão América",t:"Vingadores",ad:"#5B8DEF",al:"#1D3F8A",f:"Steve Rogers foi o primeiro super-soldado e carrega um escudo lendário."},
    {n:"Hulk",t:"Vingadores",ad:"#6FD36F",al:"#2E7D32",f:"O cientista Bruce Banner se transforma no Hulk quando sente muita raiva."},
    {n:"Pantera Negra",t:"Vingadores",ad:"#B79BFF",al:"#7C3AED",f:"T'Challa é rei de Wakanda e protege a nação com seu traje de vibranium."},
    {n:"Wolverine",t:"X-Men",ad:"#F5C518",al:"#1D3F8A",f:"Logan tem garras de adamantium e um poderoso fator de cura."},
    {n:"Tempestade",t:"X-Men",ad:"#B79BFF",al:"#7C3AED",f:"Ororo Munroe controla o clima e pode criar tempestades e raios."},
    {n:"Senhor das Estrelas",t:"Guardiões",ad:"#FF4D4F",al:"#B3121A",f:"Peter Quill é meio humano e lidera os Guardiões da Galáxia."},
    {n:"Rocket",t:"Guardiões",ad:"#6FD36F",al:"#2E7D32",f:"Rocket é um guaxinim geneticamente modificado, craque em armas e engenharia."}];
    const $=s=>document.querySelector(s),R=document.documentElement;
    const S={get(k,d){try{return localStorage.getItem(k)??d}catch{return d}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
    const ph=(n,c)=>"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240"><rect width="400" height="240" fill="#1B1F2A"/><circle cx="200" cy="120" r="70" fill="${c}"/><text x="200" y="142" font-size="64" text-anchor="middle" fill="#0F1117" font-family="sans-serif" font-weight="700">${n[0]}</text></svg>`);
    const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    const style=h=>`--ad:${h.ad};--al:${h.al}`;
    
    /* Preferências */
    let p={theme:S.get("theme",matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"),fs:+S.get("fs",100),hc:S.get("hc","0")==="1",mo:S.get("mo","0")==="1"};
    function apply(){
      R.dataset.theme=p.theme;R.style.setProperty("--fs",p.fs+"%");
      if(p.hc)R.dataset.contrast="high";else delete R.dataset.contrast;
      if(p.mo)R.dataset.motion="off";else delete R.dataset.motion;
      $("#contrast").setAttribute("aria-pressed",p.hc);$("#motion").setAttribute("aria-pressed",p.mo);
      S.set("theme",p.theme);S.set("fs",p.fs);S.set("hc",p.hc?1:0);S.set("mo",p.mo?1:0);
    }
    $("#theme").onclick=()=>{p.theme=p.theme==="dark"?"light":"dark";apply()};
    $("#fontUp").onclick=()=>{p.fs=Math.min(150,p.fs+10);apply()};
    $("#fontDown").onclick=()=>{p.fs=Math.max(80,p.fs-10);apply()};
    $("#contrast").onclick=()=>{p.hc=!p.hc;apply()};
    $("#motion").onclick=()=>{p.mo=!p.mo;apply();setAuto()};
    $("#reset").onclick=()=>{p={theme:"dark",fs:100,hc:false,mo:false};apply();setAuto()};
    $("#a11yBtn").onclick=e=>{const o=$("#a11y").hidden;$("#a11y").hidden=!o;e.currentTarget.setAttribute("aria-expanded",o)};
    apply();
    
    /* Favoritos, busca e filtro */
    let fav=[];try{fav=JSON.parse(S.get("fav","[]"))}catch{}
    let team="Todos";
    function render(){
      const q=norm($("#q").value.trim());
      const list=H.filter(h=>(team==="Todos"||h.t===team)&&norm(h.n).includes(q));
      $("#grid").innerHTML=list.length?list.map(h=>`<article class="card" style="${style(h)}">
        <img src="${ph(h.n,h.ad)}" alt="Ilustração provisória de ${h.n}">
        <h3>${h.n}</h3><p class="team">${h.t}</p><p>${h.f}</p>
        <button type="button" data-n="${h.n}" aria-pressed="${fav.includes(h.n)}">${fav.includes(h.n)?"Favorito":"Favoritar"}</button></article>`).join(""):"<p>Nenhum herói encontrado. Tente outro nome ou equipe.</p>";
    }
    $("#q").oninput=render;
    document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{
      team=b.dataset.t;document.querySelectorAll(".tabs button").forEach(x=>x.setAttribute("aria-pressed",x===b));render()});
    $("#grid").onclick=e=>{const b=e.target.closest("button[data-n]");if(!b)return;
      const n=b.dataset.n;fav=fav.includes(n)?fav.filter(x=>x!==n):[...fav,n];S.set("fav",JSON.stringify(fav));render();
      document.querySelector(`button[data-n="${n}"]`).focus()};
    render();
    
    /* Carrossel */
    const feat=H.slice(0,4);let i=0,timer=null,paused=false;
    function show(){const h=feat[i];
      $("#slide").innerHTML=`<div class="slide" style="${style(h)}"><img src="${ph(h.n,h.ad)}" alt="Ilustração provisória de ${h.n}"><div><h3>${h.n}</h3><p class="team">${h.t} · destaque ${i+1} de ${feat.length}</p><p>${h.f}</p></div></div>`}
    function go(d){i=(i+d+feat.length)%feat.length;show()}
    function setAuto(){clearInterval(timer);
      const off=paused||p.mo||matchMedia("(prefers-reduced-motion: reduce)").matches;
      if(!off)timer=setInterval(()=>go(1),5000);
      $("#pause").textContent=paused?"Continuar":"Pausar"}
    $("#prev").onclick=()=>go(-1);$("#next").onclick=()=>go(1);
    $("#pause").onclick=()=>{paused=!paused;setAuto()};
    show();setAuto();
    
    /* Formulários */
    const okMail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    $("#contact").onsubmit=e=>{e.preventDefault();
      const n=$("#cn").value.trim(),m=$("#ce").value.trim(),t=$("#cm").value.trim(),o=$("#cmsg");
      const err=n.length<2?"Informe seu nome (mínimo 2 letras).":!okMail(m)?"Informe um e-mail válido, como nome@exemplo.com.":t.length<10?"Escreva uma mensagem com pelo menos 10 caracteres.":"";
      o.className=err?"err":"";o.textContent=err||"Sugestão enviada. Obrigado!";
      if(!err)e.target.reset()};
    $("#loginBtn").onclick=()=>$("#login").showModal();
    $("#lclose").onclick=()=>$("#login").close();
    $("#loginForm").onsubmit=e=>{e.preventDefault();
      const o=$("#lmsg"),err=!okMail($("#le").value.trim())?"Informe um e-mail válido.":$("#lp").value.length<6?"A senha precisa ter pelo menos 6 caracteres.":"";
      o.className=err?"err":"";o.textContent=err||"Login simulado com sucesso (sem servidor).";
      if(!err)setTimeout(()=>$("#login").close(),1200)};