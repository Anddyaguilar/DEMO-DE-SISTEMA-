const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TIPOS={
 'Tienda / pulpería':[['Arroz 1 lb','Abarrotes',18,24],['Aceite 1 L','Abarrotes',62,78],['Gaseosa 1.5 L','Bebidas',32,42],['Jabón de baño','Higiene',17,25],['Café 400 g','Abarrotes',95,120],['Agua 600 ml','Bebidas',10,16]],
 'Ferretería':[['Martillo','Herramientas',140,210],['Cemento 42.5 kg','Construcción',330,390],['Clavos 1 lb','Fijaciones',24,35],['Pintura 1 galón','Pinturas',420,560],['Tubo PVC 1/2"','Fontanería',65,95],['Foco LED','Eléctricos',45,70]],
 'Farmacia':[['Acetaminofén x10','Medicamentos',12,20],['Alcohol 70 % 250 ml','Cuidado',28,42],['Suero oral','Medicamentos',20,30],['Curitas x20','Cuidado',25,40],['Vitamina C x30','Vitaminas',110,160],['Pañales x20','Bebé',190,245]],
 'Ropa y calzado':[['Camiseta','Ropa',120,220],['Pantalón jeans','Ropa',350,580],['Vestido','Ropa',300,520],['Tenis','Calzado',600,950],['Sandalias','Calzado',180,320],['Gorra','Accesorios',80,160]]};
const prods=t=>TIPOS[t].map((a,i)=>({id:i+1,nom:a[0],cat:a[1],costo:a[2],precio:a[3],stock:[40,3,25,18,2,60][i],min:5}));
const base=()=>({cfg:{nom:'Mi Negocio',tipo:'Tienda / pulpería',mon:'C$',iva:15},prod:prods('Tienda / pulpería'),ventas:[],compras:[],cli:[{nom:'Cliente general',tel:''},{nom:'María López',tel:'8888-0000'}],prov:[],users:[{nom:'admin',rol:'Administrador',pass:'1234'},{nom:'maria',rol:'Vendedor',pass:'1234'},{nom:'juan',rol:'Vendedor',pass:'1234'},{nom:'pedro',rol:'Vendedor',pass:'1234'},{nom:'caja',rol:'Cajero',pass:'1234'}],caja:null,cajas:[],parked:[],pend:[],seq:0});
const KEY='mostrador3',DEN=[1000,500,200,100,50,20,10,5,1,0.5,0.25];
let user,cli,devN,cat='';
const LOGO='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#2457d6"/><path d="M16 24h32l-4 28H20zM24 24v-4a8 8 0 0116 0v4" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>');
const logo=()=>db.cfg.logo||LOGO;
const EMO={Abarrotes:'🛒',Bebidas:'🥤',Higiene:'🧼',Herramientas:'🔨','Construcción':'🧱',Fijaciones:'🔩',Pinturas:'🎨','Fontanería':'🚰','Eléctricos':'💡',Medicamentos:'💊',Cuidado:'🩹',Vitaminas:'🍊','Bebé':'🍼',Ropa:'👕',Calzado:'👟',Accesorios:'🧢'};
const foto=p=>p.img?`<img class="thumb" src="${p.img}" alt="">`:`<span class="thumb" aria-hidden="true">${EMO[p.cat]||'📦'}</span>`;
document.addEventListener('change',e=>{const el=e.target;if(el.type!='file'||!el.files[0])return;const img=new Image(),u=URL.createObjectURL(el.files[0]);
 img.onload=()=>{const k=Math.min(1,260/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);el.dataset.url=el.name=='logo'?c.toDataURL('image/png'):c.toDataURL('image/webp',.7);URL.revokeObjectURL(u);toast('Imagen lista. Guarda los cambios.')};img.src=u});
const cod=p=>p.cod??(p.id<7?'75010000000'+p.id:'');
document.addEventListener('keydown',e=>{if(e.key!='Enter')return;
 if(e.target.name=='cod'){e.preventDefault();e.target.form.elements.nom.focus();return}
 if(e.target.id!='q')return;const v=e.target.value.trim();if(!v)return;const p=db.prod.find(p=>cod(p)==v);
 if(!p)return toast('No hay producto con el código '+v);
 q='';e.target.value='';filter();document.querySelector(`[data-a=add][data-i="${p.id}"]`).click()});
const mx=()=>db.cfg.desmax??10;
function totales(){let s=0,d=0;cart.forEach(c=>{const m=c.n*db.prod.find(p=>p.id==c.id).precio;s+=m;d+=m*(c.desc||0)/100});const i=(s-d)*db.cfg.iva/100;return `<div>Subtotal: ${money(s)}<br>Descuentos: -${money(d)}<br>IVA ${db.cfg.iva} %: ${money(i)}</div><div class="tot"><span>Total</span><span>${money(s-d+i)}</span></div>`}
function det(i){const v=db.ventas[i],num=v.num||i+1,s=(v.items||[]).reduce((a,x)=>a+x.n*(x.precio||0),0),dm=(v.items||[]).reduce((a,x)=>a+x.n*(x.precio||0)*(x.desc||0)/100,0),rr=(v.rets||[]).reduce((a,r)=>a+r.monto,0),devs=(db.devs||[]).filter(r=>r.num==num);
 const f=(a,b)=>[a,b];
 $('#tk').innerHTML=`<div class="box" style="max-width:640px;margin:auto"><h2>Detalle de factura ${num}</h2><p>${new Date(v.f).toLocaleString('es-NI')}<br>Cliente: ${esc(v.cli)}<br>Facturó: ${esc(v.user)}. Cobró: ${esc(v.cajero||'')}. Caja ${v.caja}. Pago: ${v.pg}</p>${table(['Producto','Cant.','Precio','Desc.','Importe','Devuelto'],(v.items||[]).map(x=>[esc(x.nom),x.n,money(x.precio||0),(x.desc||0)+' %',money(x.n*(x.precio||0)*(1-(x.desc||0)/100)),(v.dev||{})[x.id]||0]),'Sin detalle.')}${table(['Resumen','Monto'],[f('Subtotal',money(s)),f('Descuentos','-'+money(dm)),f('IVA '+(v.iva||0)+' %',money(v.total-s+dm)),f('<b>Total</b>','<b>'+money(v.total)+'</b>'),...(v.rets||[]).map(r=>f('Ret. '+esc(r.nom)+' '+r.pct+' %','-'+money(r.monto))),f('<b>Neto pagado</b>','<b>'+money(v.total-rr)+'</b>'),...devs.map(r=>f('Devolución: '+esc(r.motivo),'-'+money(r.monto)))],'')}<div class="row" style="margin-top:12px"><button class="pri" data-a="tk" data-i="${i}">Ver ticket</button><button data-a="cerrar">Cerrar</button></div></div>`;
 $('#tk').classList.remove('hide')}
const sel={};
const RET=[{nom:'IR bienes y servicios',pct:2,min:1000},{nom:'IR servicios profesionales',pct:10,min:0},{nom:'IR bienes agropecuarios',pct:3,min:0},{nom:'IMI Alcaldía',pct:1,min:0},{nom:'',pct:0,min:0}];
const rets=()=>db.cfg.ret||RET;
const baseF=f=>f.total/(1+(f.iva||0)/100);
const retDe=f=>rets().map((r,k)=>({...r,k})).filter(r=>(sel[f.num]||[]).includes(r.k)&&r.nom&&r.pct>0&&baseF(f)>=r.min).map(r=>({nom:r.nom,pct:r.pct,monto:Math.round(baseF(f)*r.pct)/100}));
const suma=a=>(a||[]).reduce((s,r)=>s+r.monto,0);
const retHtml=f=>`<div class="row" style="margin:12px 0">${rets().map((r,k)=>{if(!r.nom||!r.pct)return '';const no=baseF(f)<r.min;return `<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-ret="${k}" data-f="${f.num}" ${(sel[f.num]||[]).includes(k)&&!no?'checked':''} ${no?'disabled':''}>${esc(r.nom)} ${r.pct} %${no?' (desde '+money(r.min)+')':''}</label>`}).join('')}</div><p class="num" style="margin-bottom:12px">Neto a cobrar: ${money(f.total-suma(retDe(f)))}</p>`;
const esperado=()=>db.caja.inicial+db.ventas.filter(v=>v.caja==db.caja.num&&v.pg=='Efectivo').reduce((a,v)=>a+v.total-(v.rets||[]).reduce((s,r)=>s+r.monto,0),0)+db.caja.movs.reduce((a,m)=>a+m.monto,0);
const abrir=()=>`<form class="box row" data-f="open"><h2 style="width:100%">La caja está cerrada</h2>${field('inicial','Dinero inicial','','number')}<button class="pri">Abrir caja</button></form>`;
let db;try{db=JSON.parse(localStorage.getItem('mostrador3'))}catch(e){}
db=db||base();
let rol,view,cart=[],q='',edit=null,t;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
const money=n=>db.cfg.mon+' '+n.toLocaleString('es-NI',{minimumFractionDigits:2,maximumFractionDigits:2});
const toast=m=>{$('#msg').textContent=m;$('#msg').classList.remove('hide');clearTimeout(t);t=setTimeout(()=>$('#msg').classList.add('hide'),2500)};
const table=(h,r,vacio)=>r.length?`<div class="scroll"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(f=>`<tr>${f.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`:`<p>${vacio}</p>`;
const field=(n,l,v='',type='text')=>`<label>${l}<input name="${n}" type="${type}" value="${esc(v)}" ${type=='number'?'min="0" step="any"':''} required></label>`;
const opts=(a,s)=>a.map(x=>`<option ${x==s?'selected':''}>${esc(x)}</option>`).join('');

const V={
Panel(){
 const hoy=new Date().toDateString(),vh=db.ventas.filter(v=>new Date(v.f).toDateString()==hoy),low=db.prod.filter(p=>p.stock<=p.min);
 const dias=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return{d,s:db.ventas.filter(v=>new Date(v.f).toDateString()==d.toDateString()).reduce((a,v)=>a+v.total,0)}});
 const max=Math.max(1,...dias.map(x=>x.s));
 return `<div class="stats">${[['Vendido hoy',money(vh.reduce((a,v)=>a+v.total,0))],['Ventas de hoy',vh.length],['Devuelto hoy',money((db.devs||[]).filter(r=>new Date(r.f).toDateString()==hoy).reduce((a,r)=>a+r.monto,0))],['Inventario al costo',money(db.prod.reduce((a,p)=>a+p.costo*p.stock,0))],['Productos por reponer',low.length]].map(s=>`<div class="box">${s[0]}<div class="num">${s[1]}</div></div>`).join('')}</div>
 <div class="box" style="padding-bottom:34px"><h2>Ventas de los últimos 7 días</h2><div class="bars">${dias.map(x=>`<div style="height:${x.s/max*100}%" title="${money(x.s)}"><span>${x.d.toLocaleDateString('es',{weekday:'short'})}</span></div>`).join('')}</div></div>
 <div class="box"><h2>Stock bajo</h2>${table(['Producto','Quedan','Mínimo'],low.map(p=>[esc(p.nom),`<span class="low">${p.stock}</span>`,p.min]),'Todo el inventario está sobre el mínimo.')}</div>`},
Caja(){
 const hist=`<div class="box"><h2>Cierres anteriores</h2>${table(['Caja','Abrió','Cerró','Esperado','Contado','Diferencia'],db.cajas.map(c=>[c.num,esc(c.user),esc(c.cerro),money(c.esp),money(c.cont),`<span class="${c.cont-c.esp<-0.004?'low':''}">${money(c.cont-c.esp)}</span>`]).reverse(),'Aún no hay cierres.')}</div>`;
 if(!db.caja)return abrir()+hist;
 const k=db.caja;
 return `<div class="stats"><div class="box">Caja ${k.num}, abierta por ${esc(k.user)}<div class="num">${money(k.inicial)}</div></div><div class="box">Efectivo esperado<div class="num">${money(esperado())}</div></div></div>
 <form class="box row" data-f="mov"><h2 style="width:100%">Movimiento de caja</h2><label>Tipo<select name="tipo">${opts(['Ingreso','Retiro'])}</select></label>${field('monto','Monto','','number')}${field('nota','Concepto')}<button class="pri">Registrar</button></form>
 <div class="box">${table(['Usuario','Concepto','Monto'],k.movs.map(m=>[esc(m.user),esc(m.nota),money(m.monto)]),'Sin movimientos.')}</div>
 <form class="box row" data-f="close"><h2 style="width:100%">Arqueo y cierre: cuenta billetes y monedas</h2>${DEN.map((d,i)=>`<label>${db.cfg.mon} ${d}<input name="d${i}" type="number" min="0" step="1" style="width:90px"></label>`).join('')}<button class="pri">Cerrar caja</button></form>`+hist},
Cobrar(){
 if(!db.caja)return abrir();
 return db.pend.map(f=>`<div class="box"><h2>Factura ${f.num}: ${money(f.total)}</h2><p>${esc(f.cli)}, facturó ${esc(f.user)}</p><p>${f.items.map(x=>`${x.n} × ${esc(x.nom)}`).join(', ')}</p>${retHtml(f)}<div class="row">${['Efectivo','Tarjeta','Transferencia'].map(m=>`<button class="pri" data-a="cob" data-i="${f.num}" data-m="${m}">Cobrar en ${m.toLowerCase()}</button>`).join('')}<button class="del" data-a="anu" data-i="${f.num}">Anular</button></div></div>`).join('')||'<div class="box">No hay facturas pendientes. Aparecerán aquí cuando un vendedor las envíe.</div>'},
Facturar(){
 
 return `<div class="pos"><div><input id="q" placeholder="Escanea el código o busca un producto" value="${esc(q)}" style="width:100%"><div class="chips">${['',...new Set(db.prod.map(p=>p.cat))].map(x=>`<button data-a="cat" data-i="${esc(x)}" class="${x==cat?'pri':''}">${esc(x||'Todos')}</button>`).join('')}</div><div class="prods">${db.prod.map(p=>`<button data-a="add" data-i="${p.id}" data-k="${esc((p.nom+' '+p.cat+' '+cod(p)).toLowerCase())}"data-c="${esc(p.cat)}">${foto(p)}${esc(p.nom)}<span class="num" style="font-size:22px">${money(p.precio)}</span><small>${p.stock} disponibles</small></button>`).join('')}</div></div>
 <div class="ticket"><h2>${esc(db.cfg.nom)}</h2>${cart.map(c=>{const p=db.prod.find(p=>p.id==c.id);return `<div class="ln"><span>${esc(p.nom)}<br>${c.n} × ${money(p.precio)}<br>Desc. % <input data-d="${p.id}" type="number" min="0" max="${mx()}" step="any" value="${c.desc||0}" aria-label="Descuento de ${esc(p.nom)}" style="width:70px;padding:3px 6px"></span><span><button data-a="less" data-i="${p.id}" aria-label="Quitar uno">−</button> <button data-a="add" data-i="${p.id}" aria-label="Agregar uno">+</button></span></div>`}).join('')||'<p>Toca un producto para agregarlo.</p>'}
 <label>Descuentos máx. ${mx()} % por producto</label><div id="tt">${totales()}</div>
 <select id="cl">${opts(db.cli.map(c=>c.nom),cli)}</select><button class="pri" data-a="pay">Enviar a caja</button>${db.pend.filter(f=>f.user==user).map(f=>`<div class="ln"><span>Factura ${f.num} en caja</span><span>${money(f.total)}</span></div>`).join('')}<button data-a="park">Aparcar ticket</button>${db.parked.map((t,n)=>`<div class="ln"><span>Aparcado por ${esc(t.user)} (${t.cart.length} prod.)</span><button data-a="take" data-i="${n}">Recuperar</button></div>`).join('')}</div></div>`},
Devoluciones(){
 if(!db.caja)return abrir();
 const v=db.ventas.find((v,i)=>(v.num||i+1)==devN);
 return `<form class="box row" data-f="buscar">${field('num','N.º de factura',devN||'','number')}<button class="pri">Buscar factura</button></form>`+(v?`<form class="box" data-f="dev"><h2>Factura ${devN}: ${esc(v.cli)}</h2>${table(['Producto','Vendidos','Ya devueltos','A devolver'],(v.items||[]).map((x,k)=>{const ya=(v.dev||{})[x.id]||0;return[esc(x.nom),x.n,ya,`<input name="q${k}" type="number" min="0" max="${x.n-ya}" step="1" value="0" style="width:80px">`]}),'Esta factura no tiene detalle.')}<div class="row" style="margin-top:12px">${field('motivo','Motivo')}<button class="pri">Devolver y reembolsar en efectivo</button></div></form>`:devN?'<div class="box">No existe esa factura. Revisa el número en Historial.</div>':'')+`<div class="box">${table(['Fecha','Factura','Cajero','Motivo','Reembolso'],(db.devs||[]).map(r=>[new Date(r.f).toLocaleString('es'),r.num,esc(r.user),esc(r.motivo),money(r.monto)]).reverse(),'Aún no hay devoluciones.')}</div>`},
Inventario(){
 const p=db.prod.find(x=>x.id==edit)||{};
 return `<form class="box row" data-f="prod"><h2 style="width:100%">${p.id?'Editar producto':'Nuevo producto'}</h2><label>Código de barras<input name="cod" value="${esc(p.id?cod(p):'')}"></label>${field('nom','Nombre',p.nom)}${field('cat','Categoría',p.cat)}${field('costo','Costo',p.costo,'number')}${field('precio','Precio',p.precio,'number')}${field('stock','Existencia',p.stock,'number')}${field('min','Mínimo',p.min,'number')}<label>Foto del producto<input type="file" name="foto" accept="image/*"></label><button class="pri">Guardar producto</button></form>
 <div class="box">${table(['Producto','Categoría','Costo','Precio','Existencia',''],db.prod.map(p=>[`${esc(p.nom)}<br><small>${esc(cod(p))}</small>`,esc(p.cat),money(p.costo),money(p.precio),`<span class="${p.stock<=p.min?'low':''}">${p.stock}${p.stock<=p.min?' (bajo)':''}</span>`,`<button data-a="edit" data-i="${p.id}">Editar</button> <button class="del" data-a="del" data-i="${p.id}">Eliminar</button>`]),'Agrega tu primer producto.')}</div>`},
Compras(){return `<form class="box row" data-f="compra"><label>Producto<select name="id">${db.prod.map(p=>`<option value="${p.id}">${esc(p.nom)}</option>`).join('')}</select></label>${field('n','Cantidad','','number')}${field('prov','Proveedor')}<button class="pri">Registrar compra</button></form><div class="box">${table(['Fecha','Proveedor','Producto','Cantidad'],db.compras.map(c=>[c.f,esc(c.prov),esc(c.nom),c.n]),'Aún no hay compras registradas.')}</div>`},
Clientes(){return `<form class="box row" data-f="cli">${field('nom','Nombre')}${field('tel','Teléfono')}<button class="pri">Agregar cliente</button></form><div class="box">${table(['Nombre','Teléfono'],db.cli.map(c=>[esc(c.nom),esc(c.tel)]),'')}</div>`},
Historial(){return `<div class="box">${table(['N.º','Fecha','Facturó','Cobró','Caja','Cliente','Pago','Artículos','Total',''],db.ventas.map((v,i)=>[i+1,new Date(v.f).toLocaleString('es'),esc(v.user),esc(v.cajero),v.caja,esc(v.cli),v.pg,v.n,money(v.total),`<button data-a="det" data-i="${i}">Detalle</button> <button data-a="tk" data-i="${i}">Ticket</button>`]).reverse(),'Aún no hay ventas. Cobra una factura para verla aquí.')}</div>`},
Usuarios(){return `<form class="box row" data-f="user">${field('nom','Usuario')}${field('pass','Contraseña','','password')}<label>Rol<select name="rol">${opts(['Vendedor','Cajero','Administrador','Bodega'])}</select></label><button class="pri">Agregar usuario</button></form><div class="box">${table(['Usuario','Rol'],db.users.map(u=>[esc(u.nom),u.rol]),'')}</div>`},
Configuración(){const c=db.cfg;return `<form class="box row" data-f="cfg">${field('nom','Nombre del negocio',c.nom)}${[['ruc','Número RUC'],['dir','Dirección'],['tel','Teléfono'],['correo','Correo'],['aut','N.º de autorización DGI'],['pie','Mensaje al pie del ticket']].map(([n,t])=>`<label>${t}<input name="${n}" value="${esc(c[n]||'')}"></label>`).join('')}<h2 style="width:100%;margin:8px 0 0">Retenciones (máximo 5)</h2>${rets().map((r,k)=>`<div class="row" style="width:100%"><label>Nombre ${k+1}<input name="rn${k}" value="${esc(r.nom)}"></label><label>%<input name="rp${k}" type="number" min="0" max="100" step="any" value="${r.pct}" style="width:90px"></label><label>Base mínima<input name="rm${k}" type="number" min="0" step="any" value="${r.min}" style="width:120px"></label></div>`).join('')}<label>Descuento máximo del vendedor %<input name="desmax" type="number" min="0" max="99" step="any" value="${mx()}"></label><label>Logo del negocio<input type="file" name="logo" accept="image/*"></label><img class="logo" src="${logo()}" alt="Logo actual"><button type="button" data-a="nologo">Usar logo del sistema</button><label>Papel térmico (mm)<select name="ancho">${opts(['80','58'],c.ancho||'80')}</select></label><label>Tipo de negocio (carga productos de ejemplo)<select name="tipo">${opts(Object.keys(TIPOS),c.tipo)}</select></label>${field('mon','Moneda',c.mon)}${field('iva','IVA %',c.iva,'number')}<button class="pri">Guardar cambios</button></form><button class="del" data-a="reset">Restablecer la demo</button>`}
};
const ICO={Devoluciones:'M9 7L4 12l5 5M4 12h11a5 5 0 000-10',Panel:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',Cobrar:'M3 6h18v12H3zM12 9a3 3 0 100 6 3 3 0 000-6z',Facturar:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',Caja:'M4 10h16v10H4zM7 10V4h10v6M10 15h4',Inventario:'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10',Compras:'M3 4h3l2 11h10l2-8H7M9 20h.01M17 20h.01',Clientes:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 5a4 4 0 010 7M22 21a7 7 0 00-4-6',Historial:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',Usuarios:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',Configuración:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',out:'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10'};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]}"/></svg>`;
function ver(i){
 const v=db.ventas[i],c=db.cfg,iva=v.iva??c.iva,sub=v.total/(1+iva/100),l=(a,b)=>`<div><span>${a}</span><span>${b}</span></div>`;
 $('#tk').innerHTML=`<div class="paper w${c.ancho||80}"><p><b>${esc(c.nom)}</b>${[c.ruc&&'RUC: '+c.ruc,c.dir,c.tel&&'Tel: '+c.tel,c.correo].filter(Boolean).map(x=>'<br>'+esc(x)).join('')}</p><hr>${l('Factura N.º',v.num||i+1)}${l('Fecha',new Date(v.f).toLocaleString('es-NI'))}${l('Cliente',esc(v.cli))}${l('Vendedor',esc(v.user))}${l('Cajero',esc(v.cajero||''))}<hr>${(v.items||[]).map(x=>`${esc(x.nom)}${l(x.n+' x '+money(x.precio||0)+(x.desc?' (-'+x.desc+' %)':''),money(x.n*(x.precio||0)*(1-(x.desc||0)/100)))}`).join('<br>')}<hr>${(v.items||[]).some(x=>x.desc)?(()=>{const g=v.items.reduce((a,x)=>a+x.n*x.precio,0);return l('Antes de desc.',money(g))+l('Descuentos','-'+money(g-sub))})():''}${iva?l('Subtotal',money(sub))+l('IVA '+iva+' %',money(v.total-sub)):''}<b>${l('TOTAL',money(v.total))}</b>${(v.rets||[]).length?v.rets.map(r=>l('Ret. '+esc(r.nom)+' '+r.pct+' %','-'+money(r.monto))).join('')+'<b>'+l('NETO PAGADO',money(v.total-suma(v.rets)))+'</b>':''}${l('Pago',v.pg)}<hr><p>${esc(c.pie||'¡Gracias por su compra!')}</p>${c.aut?`<div class="aut">Aut. DGI: ${esc(c.aut)}</div>`:''}</div>
 <div class="acts">${/claude/.test(location.hostname)?'<span>Vista previa. Para imprimir, usa el archivo descargado.</span>':'<button class="pri" data-a="print">Imprimir ticket</button>'}<button data-a="cerrar">Cerrar</button></div>`;
 $('#tk .paper').insertAdjacentHTML('afterbegin',`<img src="${logo()}" alt="">`);
 $('#tk').classList.remove('hide');
}
function draw(){
 const items=rol=='Vendedor'?['Facturar']:rol=='Cajero'?['Cobrar','Devoluciones','Caja','Historial']:rol=='Bodega'?['Inventario','Compras']:Object.keys(V);
 $('#nav').innerHTML=`<b><img src="${logo()}" class="logo" alt="">${esc(db.cfg.nom)}</b>`+items.map(k=>`<button data-v="${k}" class="${k==view?'on':''}">${ico(k)}${k}</button>`).join('')+`<button data-a="out">${ico('out')}Cerrar sesión</button>`;
 $('#main').innerHTML=`<header><div style="display:flex;align-items:center;gap:14px"><button class="burger" data-a="menu" aria-label="Abrir o cerrar el menú"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><h1>${view}</h1></div><span>${esc(user)} (${rol}), ${db.caja?'caja '+db.caja.num+' abierta':'caja cerrada'}</span></header>`+V[view]();
 filter();
 if(view=='Facturar'&&matchMedia('(pointer:fine)').matches)$('#q').focus();
}
const filter=()=>document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('hide',!b.dataset.k.includes(q.toLowerCase())||(cat&&b.dataset.c!=cat)));
document.addEventListener('input',e=>{const id=e.target.dataset.d;if(id){const c=cart.find(c=>c.id==id),val=Math.max(0,Math.min(mx(),+e.target.value||0));c.desc=val;if(+e.target.value>mx())e.target.value=val;$('#tt').innerHTML=totales()}});
$('#lg').src=logo();
$('#fl').onsubmit=e=>{e.preventDefault();const u=$('#u').value.trim().toLowerCase();
 const x=db.users.find(x=>x.nom.toLowerCase()==u&&x.pass==$('#p').value);if(!x)return toast('Usuario o contraseña incorrectos.');
 user=x.nom;rol=x.rol;cart=[];view={Administrador:'Panel',Vendedor:'Facturar',Cajero:'Cobrar',Bodega:'Inventario'}[rol];$('#login').classList.add('hide');$('#app').classList.remove('hide');draw()};
$('#app').onclick=e=>{if(e.target.id=='app')e.target.classList.remove('open')};
document.addEventListener('input',e=>{if(e.target.id=='q'){q=e.target.value;filter()}});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a],[data-v]');if(!b)return;const{a,v,i}=b.dataset,p=db.prod.find(x=>x.id==i),c=cart.find(x=>x.id==i);
 if(a=='print')return window.print();
 if(a=='cerrar'){$('#tk').classList.add('hide');return}
 if(a=='det')return det(+i);
 if(a=='tk')return ver(+i);
 if(a=='cat'){cat=i;return draw()}
 if(a=='nologo'){delete db.cfg.logo;save()}
 if(a=='menu'){$('#app').classList.toggle('open');return}
 if(v||a=='out')$('#app').classList.remove('open');
 if(v){view=v;edit=null}
 if(a=='out'){$('#lg').src=logo();cart=[];$('#app').classList.add('hide');$('#login').classList.remove('hide');return}
 if(a=='add'){if((c?c.n:0)>=p.stock)return toast('No hay más existencias de '+p.nom);c?c.n++:cart.push({id:p.id,n:1})}
 if(a=='less'&&--c.n==0)cart=cart.filter(x=>x!=c);
 if(a=='park'){if(!cart.length)return toast('No hay nada que aparcar');db.parked.push({user,cart});cart=[];save()}
 if(a=='take'){if(cart.length)return toast('Primero cobra o aparca el ticket actual');cart=db.parked.splice(+i,1)[0].cart.filter(c=>db.prod.some(p=>p.id==c.id));save()}
 if(a=='pay'){if(!cart.length)return toast('Agrega al menos un producto');if(cart.some(c=>db.prod.find(p=>p.id==c.id).stock<c.n))return toast('Otro usuario vendió parte de esas existencias. Ajusta las cantidades.');let s=0,n=0;cart.forEach(c=>{const p=db.prod.find(p=>p.id==c.id);p.stock-=c.n;s+=p.precio*c.n*(1-(c.desc||0)/100);n+=c.n});db.pend.push({num:++db.seq,user,cli:$('#cl').value,n,total:s*(1+db.cfg.iva/100),items:cart.map(c=>{const p=db.prod.find(p=>p.id==c.id);return{id:c.id,n:c.n,nom:p.nom,precio:p.precio,desc:c.desc||0}}),iva:db.cfg.iva});cart=[];cli='';save();toast('Factura '+db.seq+' enviada a caja')}
 if(a=='cob'||a=='anu'){const f=db.pend.find(f=>f.num==i);if(!f)return draw();
  if(a=='anu'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmar anulación';return}f.items.forEach(x=>{const p=db.prod.find(p=>p.id==x.id);if(p)p.stock+=x.n})}
  else{if(!db.caja)return draw();db.ventas.push({user:f.user,cajero:user,caja:db.caja.num,f:Date.now(),cli:f.cli,pg:b.dataset.m,n:f.n,total:f.total,rets:retDe(f),num:f.num,items:f.items,iva:f.iva});ver(db.ventas.length-1);toast('Factura '+f.num+' cobrada')}
  db.pend=db.pend.filter(x=>x!=f);save()}
 if(a=='edit')edit=+i;
 if(a=='del'||a=='reset'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmar';return}
  if(a=='del'){db.prod=db.prod.filter(x=>x!=p);cart=cart.filter(x=>x.id!=i)}else{db=base();cart=[]}save()}
 draw()});
document.addEventListener('submit',e=>{
 const f=e.target.dataset.f;if(!f)return;e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
 const url=e.target.querySelector('[type=file]')?.dataset.url;delete d.foto;delete d.logo;if(url)d[f=='cfg'?'logo':'img']=url;else if(f=='cfg'&&db.cfg.logo)d.logo=db.cfg.logo;
 if(f=='prod'){d.cod=d.cod.trim();if(d.cod&&db.prod.some(x=>x.id!=edit&&cod(x)==d.cod))return toast('Ese código ya lo tiene otro producto');['costo','precio','stock','min'].forEach(k=>d[k]=+d[k]);const p=db.prod.find(x=>x.id==edit);p?Object.assign(p,d):db.prod.push({id:Date.now(),...d});edit=null}
 if(f=='compra'){const p=db.prod.find(x=>x.id==d.id);if(!p||+d.n<=0)return toast('Indica una cantidad mayor que cero');p.stock+=+d.n;db.compras.unshift({f:new Date().toLocaleDateString('es'),prov:d.prov,nom:p.nom,n:+d.n})}
 if(f=='open'){if(!db.caja)db.caja={num:db.cajas.length+1,user,inicial:+d.inicial,movs:[]}}
 if((f=='mov'||f=='close')&&!db.caja)return draw();
 if(f=='mov')db.caja.movs.push({user,nota:d.nota,monto:d.tipo=='Retiro'?-d.monto:+d.monto});
 if(f=='close'){if(db.pend.length)return toast('Cobra o anula las facturas pendientes antes de cerrar');db.cajas.push({num:db.caja.num,user:db.caja.user,cerro:user,esp:esperado(),cont:DEN.reduce((a,x,i)=>a+x*(+d['d'+i]||0),0)});db.caja=null}
 if(f=='buscar'){devN=+d.num;return draw()}
 if(f=='dev'){const v=db.ventas.find((v,i)=>(v.num||i+1)==devN);if(!v||!db.caja)return draw();
  v.dev=v.dev||{};const its=(v.items||[]).map((x,k)=>({...x,q:Math.floor(+d['q'+k]||0)})).filter(x=>x.q>0);
  if(!its.length)return toast('Indica cuántas unidades se devuelven');
  if(its.some(x=>x.q>x.n-(v.dev[x.id]||0)))return toast('No puedes devolver más de lo vendido');
  const monto=its.reduce((a,x)=>a+x.q*x.precio*(1-(x.desc||0)/100),0)*(1+(v.iva||0)/100)*(1-suma(v.rets)/v.total);
  if(monto>esperado()+0.004)return toast('No hay suficiente efectivo en caja');
  its.forEach(x=>{v.dev[x.id]=(v.dev[x.id]||0)+x.q;const p=db.prod.find(p=>p.id==x.id&&p.nom==x.nom);if(p)p.stock+=x.q});
  db.caja.movs.push({user,nota:'Devolución factura '+devN,monto:-monto});
  db.devs=db.devs||[];db.devs.push({f:Date.now(),num:devN,user,motivo:d.motivo,monto});
  const c=db.cfg;$('#tk').innerHTML=`<div class="paper w${c.ancho||80}"><p><b>${esc(c.nom)}</b>${[c.ruc&&'RUC: '+c.ruc,c.dir,c.tel,c.correo].filter(Boolean).map(x=>'<br>'+esc(x)).join('')}</p><hr><p><b>COMPROBANTE DE DEVOLUCIÓN</b></p><div><span>Factura</span><span>${devN}</span></div><div><span>Fecha</span><span>${new Date().toLocaleString('es-NI')}</span></div><hr>${its.map(x=>`<div><span>${x.q} x ${esc(x.nom)}</span></div>`).join('')}<div><b>Reembolso</b><b>${money(monto)}</b></div><p>Motivo: ${esc(d.motivo)}</p><br><p>_______________<br>Firma del cliente</p></div><div class="acts">${/claude/.test(location.hostname)?'':'<button class="pri" data-a="print">Imprimir</button>'}<button data-a="cerrar">Cerrar</button></div>`;$('#tk').classList.remove('hide');
  devN=0;save();draw();return toast('Devolución registrada')}
 if(f=='cli')db.cli.push(d);
 if(f=='user'){if(db.users.some(x=>x.nom.toLowerCase()==d.nom.toLowerCase()))return toast('Ese usuario ya existe');db.users.push(d)}
 if(f=='cfg'){d.iva=+d.iva;d.desmax=Math.min(99,+d.desmax||0);d.ret=[0,1,2,3,4].map(k=>({nom:d['rn'+k].trim(),pct:+d['rp'+k]||0,min:+d['rm'+k]||0}));[0,1,2,3,4].forEach(k=>{delete d['rn'+k];delete d['rp'+k];delete d['rm'+k]});if(d.tipo!=db.cfg.tipo){db.prod=prods(d.tipo);cart=[];db.pend=[];db.parked=[]}db.cfg=d}
 save();draw();toast('Cambios guardados')});
addEventListener('storage',e=>{if(e.key!=KEY||!e.newValue)return;db=JSON.parse(e.newValue);cart=cart.filter(c=>db.prod.some(p=>p.id==c.id));if(user&&!$('#app').classList.contains('hide')&&(document.activeElement.tagName!='INPUT'||document.activeElement.id=='q'))draw()});
document.addEventListener('change',e=>{if(e.target.id=='cl')cli=e.target.value;
 const{ret,f}=e.target.dataset;if(ret!=null){const s=(sel[f]||[]).filter(k=>k!=+ret);if(e.target.checked)s.push(+ret);sel[f]=s;draw()}});
