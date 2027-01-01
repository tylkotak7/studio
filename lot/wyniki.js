// Karta wynikow: kolko = ponizej par, kwadrat = powyzej
export const wzgl=d=>d>0?`+${d}`:d<0?`−${-d}`:'E';
export const znak=(n,p)=>{if(!n)return'<i class="w0"></i>';const d=n-p;return`<i class="${d<=-2?'w2 w':d<0?'w1 w':d===0?'':d===1?'g1 w':'g2 w'}">${n}</i>`};
const tys=p=>p<1000?String(p):(p/1000).toFixed(p<99500?1:0).replace('.',',')+'k';
// wiersze = [[nazwa, wyniki, klasa, punkty za dolki]]
export function karta(par,wiersze){const S=par.reduce((a,b)=>a+b,0);return`<table class="kwd"><tr><th>Dołek</th>${par.map((_,i)=>`<th>${i+1}</th>`).join('')}<th>Suma</th></tr><tr class="pr"><td>Par</td>${par.map(p=>`<td>${p}</td>`).join('')}<td>${S}</td></tr>${wiersze.map(([n,w,k,pd])=>`<tr class="${k||''}"><td>${n}</td>${par.map((p,i)=>`<td>${znak(w[i],p)}${pd?`<small>${w[i]?tys(pd[i]||0):''}</small>`:''}</td>`).join('')}<td class="sm">${w.length?w.reduce((a,b)=>a+b,0):''}${pd&&w.length?`<small>${tys(pd.reduce((a,b)=>a+b,0))}</small>`:''}</td></tr>`).join('')}</table>`}
