let cleanup=null;const $=s=>document.querySelector(s),main=$('#main'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NAV=[['home','Dashboard','layout-grid'],['map','Peta & Lokasi','map-pin'],['workflow','Workflow','workflow'],['mail','Email SMTP','mail'],['terminal','Terminal','terminal-square'],['nmap','Nmap','radar'],['api','API Lab','plug-zap'],['weather','Cuaca','cloud-sun'],['ai','AI Assistant','bot'],['globe','Globe 3D','globe-2'],['ext','Ekstensi GitHub','github']];
$('#nav').innerHTML=`<div class=brand><i data-lucide=shield-check></i><b>Sentinel</b></div>`+NAV.map(([id,n,i])=>`<a href="#${id}"><i data-lucide=${i}></i>${n}</a>`).join('')+'<small>Tool keamanan</small>'+T.map(t=>`<a href="#t/${t.id}"><i data-lucide=${t.icon}></i>${t.name}</a>`).join('');
function home(){main.innerHTML=`<h1>Toolkit Keamanan</h1><input id=s placeholder="Cari tool..." style="max-width:360px;margin-bottom:18px"><div class=grid>${T.map((t,i)=>`<a class=card style="--i:${i}" href="#t/${t.id}" data-n="${(t.name+t.desc).toLowerCase()}"><i data-lucide=${t.icon}></i><b>${t.name}</b><p>${t.desc}</p></a>`).join('')}</div>`;
  $('#s').oninput=e=>document.querySelectorAll('.card').forEach(c=>c.hidden=!c.dataset.n.includes(e.target.value.toLowerCase()))}
function toolView(id){const t=T.find(x=>x.id==id);if(!t)return home();
  main.innerHTML=`<h1>${t.name}</h1><p style="color:var(--mu);margin-top:-10px">${t.desc}</p><form class=form>${t.fields.map(f=>f.type=='select'?`<label>${f.label}<select name=${f.id}>${f.opts.map(o=>`<option>${o}</option>`).join('')}</select></label>`:`<label>${f.label}<textarea name=${f.id} rows=${f.rows||2}>${esc(f.def||'')}</textarea></label>`).join('')}<button class=pri><i data-lucide=play></i>Jalankan</button> <button type=button id=cp><i data-lucide=copy></i>Salin hasil</button></form><pre id=out>Hasil muncul di sini.</pre>`;
  const out=$('#out');$('#cp').onclick=()=>navigator.clipboard.writeText(out.textContent);
  main.querySelector('form').onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));out.className='';
    try{out.textContent='...';out.textContent=await t.run(v);out.className='ok'}catch(x){out.textContent='Error: '+x.message;out.className='err'}}}
function mailView(){main.innerHTML=`<h1>Email SMTP</h1><form class=form><label>APP_TOKEN (dari .env)<input name=tk type=password></label><label>Kepada<input name=to type=email required></label><label>Subjek<input name=subject></label><label>Isi pesan<textarea name=text rows=5></textarea></label><button class=pri><i data-lucide=send></i>Kirim</button></form><pre id=out>Atur SMTP di file .env terlebih dulu.</pre>`;
  main.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),o=$('#out');o.className='';
    try{await post('/mail',f,{'x-app-token':f.tk});o.textContent='Email terkirim.';o.className='ok'}catch(x){o.textContent='Error: '+x.message;o.className='err'}}}
function route(){cleanup?.();cleanup=null;const h=location.hash.slice(1)||'home';
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+h));
  main.className='';void main.offsetWidth;main.className='enter';
  ({home,map:mapView,workflow:wfView,mail:mailView,terminal:terminalView,nmap:nmapView,api:apiView,weather:weatherView,ai:aiView,globe:globeView,ext:extView})[h]?.call?.()??(h.startsWith('t/')?toolView(h.slice(2)):home());
  lucide.createIcons()}
addEventListener('hashchange',route);route();
