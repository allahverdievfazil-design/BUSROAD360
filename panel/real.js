/* BusRoad360 · Depo 4 real məlumat: yalnız girişdən sonra Supabase-dən yüklənir. Səhifədə real ad/tabel saxlanmır. */
(function(){
const U='https://yvvpdsmrotkobwoxunti.supabase.co',K='sb_publishable_aQgZwkjlY0Vq73GlyKrMyA_Qm1Y51yH';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const bar=document.createElement('div');
bar.id='realbar';bar.style.cssText='position:fixed;left:14px;bottom:14px;z-index:80;background:#0b1f1b;color:#e9f2ee;border-radius:12px;padding:10px 14px;font:600 13px Inter,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:340px;line-height:1.4';
bar.innerHTML='Demo: Depo 4 məlumatı dəyişdirilib. <a href="/app/?back=panel" style="color:#e6f5c8">Daxil olun</a> və real tabel, ad görünsün.';
document.body.appendChild(bar);
function load(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
async function all(sb,mk){let out=[],f=0;for(;;){const {data,error}=await mk().range(f,f+999);if(error)throw error;out=out.concat(data);if(data.length<1000)break;f+=1000}return out}
(async()=>{
 if(!Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k)))return;
 await load('/app/supabase.js');
 const sb=supabase.createClient(U,K);
 const {data:{user}}=await sb.auth.getUser();if(!user)return;
 const {data:p}=await sb.from('profiles').select('role,depot_id,full_name').eq('id',user.id).maybeSingle();
 if(!p||!['hr','management','dispatcher'].includes(p.role)){bar.innerHTML='Bu hesabla real məlumat açılmır.';return}
 bar.textContent='Real məlumat yüklənir…';
 const dr=await all(sb,()=>sb.from('drivers').select('sicil,full_name,line').eq('depot_id',4).order('sicil'));
 const at=await all(sb,()=>sb.from('attendance').select('sicil,day,worked,ezam').gte('day','2026-12-01').lt('day','2027-01-01').order('day'));
 const days=[...new Set(at.map(a=>a.day))].sort();const last=days.length?+days[days.length-1].slice(8,10):0;
 const D=Array.from({length:last},(_,i)=>String(i+1).padStart(2,'0'));
 const by={};for(const a of at){const i=+a.day.slice(8,10)-1;(by[a.sicil]??={w:Array(last).fill(0),e:Array(last).fill(0)});if(a.worked)by[a.sicil].w[i]=1;if(a.ezam)by[a.sicil].e[i]=1}
 const R=dr.filter(d=>by[d.sicil]).map(d=>[d.sicil,d.full_name,d.line||'',by[d.sicil].w,by[d.sicil].e]);
 R.sort((a,b)=>b[4].reduce((x,y)=>x+y,0)-a[4].reduce((x,y)=>x+y,0)||b[3].reduce((x,y)=>x+y,0)-a[3].reduce((x,y)=>x+y,0)||a[1].localeCompare(b[1],'az'));
 // köhnə dinləyiciləri silmək üçün idarəetmə elementlərini klonla
 ['pq','pl','prate','pdays'].forEach(i=>{const e=$(i);if(e){const c=e.cloneNode(true);e.replaceWith(c)}});
 const pl=$('pl');pl.innerHTML='<option value="">Bütün xətlər</option>'+[...new Set(R.map(r=>r[2]).filter(Boolean))].sort().map(x=>'<option>'+esc(x)+'</option>').join('');
 const lede=document.querySelector('#pul .lede');if(lede)lede.textContent='Real məlumat (bazadan): Depo 4, 01–'+D[D.length-1]+'.12, '+R.length+' sürücü. Kim neçə gün işləyib və ezamiyyət günləri.';
 function draw(){const q=$('pq').value.trim().toLowerCase(),l=$('pl').value,rate=+$('prate').value||0,dd=$('pdays').checked;
  const a=R.filter(r=>(!q||r[1].toLowerCase().includes(q)||r[0].includes(q))&&(!l||r[2]===l));
  const t=$('ptb');t.tHead.innerHTML='<tr><th>Tabel</th><th>Sürücü</th><th>Xətt</th><th>İşlədiyi gün</th><th>Ezam günü</th><th>Ezam, AZN</th>'+(dd?D.map(d=>'<th>'+d+'.12</th>').join(''):'')+'</tr>';
  t.tBodies[0].innerHTML=a.map(r=>{const w=r[3].reduce((x,y)=>x+y,0),e=r[4].reduce((x,y)=>x+y,0);return '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[2]||'—')+'</td><td>'+w+'</td><td>'+(e||'')+'</td><td>'+(e?(e*rate).toLocaleString('az-AZ'):'')+'</td>'+(dd?r[3].map((v,i)=>'<td>'+(r[4][i]?'E':v?'1':'')+'</td>').join(''):'')+'</tr>'}).join('');
  const W=a.reduce((s,r)=>s+r[3].reduce((x,y)=>x+y,0),0),E=a.reduce((s,r)=>s+r[4].reduce((x,y)=>x+y,0),0);
  t.tFoot.innerHTML='<tr style="font-weight:700"><td></td><td>Cəmi: '+a.length+' sürücü</td><td></td><td>'+W+'</td><td>'+E+'</td><td>'+(E*rate).toLocaleString('az-AZ')+'</td>'+(dd?D.map((d,i)=>'<td>'+a.reduce((s,r)=>s+r[3][i],0)+'</td>').join(''):'')+'</tr>';
  $('pkp').innerHTML=[[R.length,'sürücü'],[W,'iş günü (seçilmiş)'],[E,'ezam günü'],[(E*rate).toLocaleString('az-AZ')+' ₼','ezam məbləği']].map(k=>'<div class="kp"><div class="n">'+esc(k[0])+'</div><div class="l">'+esc(k[1])+'</div></div>').join('')}
 ['pq','pl','prate','pdays'].forEach(i=>$(i).addEventListener(i==='pq'?'input':'change',draw));draw();
 bar.innerHTML='Real məlumat: '+esc(p.full_name||user.email)+' · Depo 4 (Hesabatlar və pul) · <a href="#" id="rbout" style="color:#e6f5c8">Çıxış</a>';
 $('rbout').onclick=async e=>{e.preventDefault();await sb.auth.signOut();location.reload()};
})().catch(e=>{bar.textContent='Real məlumat yüklənmədi: '+(e.message||e)});
})();
