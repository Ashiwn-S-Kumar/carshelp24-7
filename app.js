const paths={
grid:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="14" y="3" width="7" height="8" rx="2"/><rect x="3" y="14" width="8" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
car:'<path d="m3 14 2-6 3-3h8l3 3 2 6v5h-3v-3H6v3H3zM5 11h14M6 14h2m8 0h2"/>',
wrench:'<path d="M14 6a5 5 0 0 0-6 6l-5 5a2.5 2.5 0 0 0 4 4l6-6a5 5 0 0 0 6-7l-4 4-3-3z"/>',
truck:'<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
phone:'<path d="M5 3 3 6c0 7 8 15 15 15l3-3-5-4-2 2c-3-1-5-3-6-6l2-2z"/>',
headset:'<path d="M3 14v-3a9 9 0 0 1 18 0v5c0 3-2 5-6 5"/><rect x="3" y="11" width="4" height="7" rx="2"/><rect x="17" y="11" width="4" height="7" rx="2"/>',
plus:'<path d="M12 4v16M4 12h16"/>'};
const icon=n=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+paths[n]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const types={authorized:['Service centers','car'],garage:['Private shops','wrench'],towing:['Towing services','truck'],roadside:['Breakdown help','headset'],all:['All providers','grid'],saved:['Saved providers','bookmark']};
const finderType=document.querySelector('#finderType'),ratedOnly=document.querySelector('#ratedOnly');
const labels={authorized:'Service center',garage:'Private shop',towing:'Towing'};
const samples=publicDirectory;
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
let custom=read('atlas-custom',[]), saved=read('atlas-saved',[]), active='authorized', query='', city='', district='', brand='', locality='', currentPosition=null;
const persist=()=>{localStorage.setItem('atlas-custom',JSON.stringify(custom));localStorage.setItem('atlas-saved',JSON.stringify(saved))};
const all=()=>[...custom,...samples,...ratedPrivateGarages];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const districts=["Bagalkote","Ballari","Belagavi","Bengaluru Urban","Bengaluru Rural","Bengaluru South","Bidar","Chamarajanagara","Chikkaballapura","Chikkamagaluru","Chitradurga","Dakshina Kannada","Davanagere","Dharwad","Gadag","Hassan","Haveri","Kalaburagi","Kodagu","Kolar","Koppal","Mandya","Mysuru","Raichur","Shivamogga","Tumakuru","Udupi","Uttara Kannada","Vijayanagara","Vijayapura","Yadgir"];
const headquarters=["Bagalkote","Ballari","Belagavi","Bengaluru","Devanahalli","Ramanagara","Bidar","Chamarajanagar","Chikkaballapur","Chikkamagaluru","Chitradurga","Mangaluru","Davanagere","Dharwad","Gadag","Hassan","Haveri","Kalaburagi","Madikeri","Kolar","Koppal","Mandya","Mysuru","Raichur","Shivamogga","Tumakuru","Udupi","Karwar","Hosapete","Vijayapura","Yadgir"];
const providerDistrict=p=>p.district||(p.city==='Bengaluru'?'Bengaluru Urban':'');
function companies(){const el=document.querySelector('#brand');const names=[...new Set(['Maruti Suzuki','Hyundai','Tata','Mahindra','Toyota','Honda','Kia','MG','Volkswagen','Skoda','Renault','Nissan','BMW','Mercedes-Benz','Audi','Jeep','Citroën','BYD','Ford',...all().map(p=>p.brand).filter(b=>b&&b!=='Multi-brand'&&b!=='Vehicle towing')])].sort();el.innerHTML='<option value="">All car companies</option>'+names.map(b=>'<option>'+esc(b)+'</option>').join('');el.value=brand;}
function cities(){companies();const el=document.querySelector('#city');let names=district?[...new Set([...headquarters.filter((t,i)=>districts[i]===district),...all().filter(p=>providerDistrict(p)===district).map(p=>p.city)])]:[...new Set([...headquarters,...all().map(p=>p.city)])];el.innerHTML='<option value="">All cities and towns</option>'+names.sort().map(c=>'<option>'+esc(c)+'</option>').join('');el.value=city}

function filters(){
document.querySelector('#nav').innerHTML=Object.entries(types).map(([k,[n,i]])=>'<button data-type="'+k+'" class="'+(active===k?'active':'')+'">'+icon(i)+n+'</button>').join('');
document.querySelector('#tabs').innerHTML=Object.entries(types).filter(([k])=>k!=='saved').map(([k,[n]])=>'<button data-type="'+k+'" class="'+(active===k?'active':'')+'">'+n+'</button>').join('');
}
function areaName(p){return p.name.includes(' – ')?p.name.split(' – ').slice(1).join(' – '):p.area;}
function locations(){const el=document.querySelector('#locality');const names=[...new Set(all().filter(p=>(!district||providerDistrict(p)===district)&&(!city||p.city===city)).map(areaName))].sort();el.innerHTML='<option value="">All local areas</option>'+names.map(n=>'<option>'+esc(n)+'</option>').join('');el.value=locality;}
const districtPoints={"Bagalkote":[16.18,75.7],"Ballari":[15.14,76.92],"Belagavi":[15.85,74.5],"Bengaluru Urban":[12.97,77.59],"Bengaluru Rural":[13.23,77.71],"Bengaluru South":[12.72,77.28],"Bidar":[17.91,77.52],"Chamarajanagara":[11.93,76.94],"Chikkaballapura":[13.44,77.73],"Chikkamagaluru":[13.32,75.77],"Chitradurga":[14.23,76.4],"Dakshina Kannada":[12.87,74.84],"Davanagere":[14.46,75.92],"Dharwad":[15.46,75.01],"Gadag":[15.43,75.63],"Hassan":[13.01,76.1],"Haveri":[14.79,75.4],"Kalaburagi":[17.33,76.83],"Kodagu":[12.42,75.74],"Kolar":[13.14,78.13],"Koppal":[15.35,76.15],"Mandya":[12.52,76.9],"Mysuru":[12.3,76.65],"Raichur":[16.21,77.34],"Shivamogga":[13.93,75.57],"Tumakuru":[13.34,77.1],"Udupi":[13.34,74.74],"Uttara Kannada":[14.81,74.13],"Vijayanagara":[15.27,76.39],"Vijayapura":[16.83,75.71],"Yadgir":[16.77,77.14]};
const townPoints={"Mangaluru":[12.87,74.84],"Mangalore":[12.87,74.84],"Udupi":[13.34,74.74],"Belagavi":[15.85,74.5],"Madikeri":[12.42,75.74],"Coorg":[12.42,75.74],"Kushal Nagar":[12.46,75.96],"Kushalnagar":[12.46,75.96],"Hubli":[15.36,75.12],"Hubballi":[15.36,75.12],"Sakleshpur":[12.94,75.79],"Sagar":[14.17,75.03],"Hosapete":[15.27,76.39],"Hosptet":[15.27,76.39],"Doddaballapura":[13.29,77.54],"Channapatna":[12.65,77.21],"Ramanagara":[12.72,77.28],"Hassan":[13.01,76.1],"Chikkamagaluru":[13.32,75.77],"Chickmagalur":[13.32,75.77],"Mysuru":[12.3,76.65],"Mysore":[12.3,76.65],"Bengaluru":[12.97,77.59],"Bangalore":[12.97,77.59],"Tumkur":[13.34,77.1],"Tumakuru":[13.34,77.1],"Gulbarga":[17.33,76.83],"Kalaburagi":[17.33,76.83]};
const placeKey=t=>String(t||'').toLowerCase().replace(/\b(h\.?o\.?|s\.?o\.?|b\.?o\.?)\b.*$/i,'').replace(/[^a-z0-9]/g,'');
const aliases={mangalore:'mangaluru',mysore:'mysuru',belgaum:'belagavi',hubli:'hubballi',tumkur:'tumakuru',shimoga:'shivamogga',gulbarga:'kalaburagi',bijapur:'vijayapura',bellary:'ballari',bijapur:'vijayapura',bagalkot:'bagalkote',udupi:'udupi',coorg:'madikeri',kodagu:'madikeri',bangalore:'bengaluru',chikmagalur:'chikkamagaluru',hospet:'hosapete',ramanagar:'ramanagara'};
const postalNames=new Map(),postalPins=new Map();
function addPostal(map,key,row){if(!key)return;if(!map.has(key))map.set(key,[]);map.get(key).push(row)}
for(const row of postalPlaces){addPostal(postalNames,placeKey(row[0]),row);addPostal(postalPins,row[1],row)}
function medianPoint(rows){if(!rows||!rows.length)return null;const best=Math.max(...rows.map(r=>r[5]));const subset=rows.filter(r=>r[5]>=best-1);const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];return [median(subset.map(r=>r[3])),median(subset.map(r=>r[4]))]}
function placeMatches(t){
const key=placeKey(t),direct=postalNames.get(key);if(direct)return direct;
const alias=aliases[key];if(alias&&postalNames.has(alias))return postalNames.get(alias);
const reverse=Object.entries(aliases).find(([old,modern])=>modern===key&&postalNames.has(old));if(reverse)return postalNames.get(reverse[0]);
return [];
}
function knownTown(t){const key=placeKey(t);const found=Object.entries(townPoints).find(([name])=>placeKey(name)===key);return found?found[1]:null}
function pointFor(p){
if(Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&p.lat>11&&p.lon>73)return [p.lat,p.lon];
const text=[p.area,p.name].join(' '),pin=text.match(/\b5\d{5}\b/);
if(pin&&postalPins.has(pin[0]))return medianPoint(postalPins.get(pin[0]));
const town=knownTown(p.city);if(town)return town;
const district=placeKey(providerDistrict(p));
const candidates=placeMatches(p.city);
const scoped=candidates.filter(r=>placeKey(r[2])===district);
if(scoped.length)return medianPoint(scoped);
if(candidates.length)return medianPoint(candidates);
return townPoints[p.city]||null;
}
function distanceKm(a,b){const rad=x=>x*Math.PI/180;const dLat=rad(b[0]-a[0]),dLon=rad(b[1]-a[1]);const h=Math.sin(dLat/2)**2+Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(dLon/2)**2;return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h))}

function render(){
filters();locations();renderBrandHelp();document.querySelector('#ratingFilter').hidden=active!=='garage';let list=all().filter(p=>(active==='all'||(active==='roadside'?(p.type==='towing'||p.type==='garage'):active==='saved'?saved.includes(p.id):p.type===active))&&(!locality||areaName(p)===locality)&&(!brand||p.brand===brand||(p.type==='garage'&&active==='all'))&&(active!=='garage'||!ratedOnly.checked||p.rating>=4.3)&&(!district||providerDistrict(p)===district)&&(!city||p.city===city)&&[p.name,p.type,p.city,p.area,p.brand,p.phone,providerDistrict(p)].join(' ').toLowerCase().includes(query.toLowerCase()));
let nearby=false, distances=new Map();
const origin=townPoints[city]||districtPoints[district]||districtPoints[districts[headquarters.indexOf(city)]];
if(!list.length&&active==='authorized'&&origin&&!query&&!locality){
list=all().filter(p=>p.type==='authorized'&&(!brand||p.brand===brand)&&pointFor(p)).map(p=>{distances.set(p.id,Math.round(distanceKm(origin,pointFor(p))));return p}).sort((a,b)=>distances.get(a.id)-distances.get(b.id)).slice(0,6);
nearby=!!list.length;
}
if(currentPosition){list=list.map(p=>{const point=pointFor(p);distances.set(p.id,point?Math.round(distanceKm(currentPosition,point)):Infinity);return p}).sort((a,b)=>distances.get(a.id)-distances.get(b.id));}
const notice=document.querySelector('#nearbyNotice');
notice.hidden=!nearby;
notice.textContent=nearby?'No matching service center listed in the selected location. Showing the closest available directory listings by approximate straight-line distance from '+(townPoints[city]?city:(district||districts[headquarters.indexOf(city)])+' district headquarters')+'. Distances use postal-area estimates. Call to confirm availability.':'';
document.querySelector('#heading').textContent=active==='all'?'Explore providers':types[active][0];
document.querySelector('#count').textContent=list.length+(nearby?' nearby':' providers');
if(active==='garage'&&!currentPosition)list.sort((a,b)=>(b.rating||0)-(a.rating||0)||(b.reviews||0)-(a.reviews||0));
const groups=new Map();for(const p of list){if(!groups.has(p.city))groups.set(p.city,[]);groups.get(p.city).push(p)}
document.querySelector('#cards').innerHTML=[...groups.entries()].sort(([a],[b])=>(nearby||currentPosition)?0:a.localeCompare(b)).map(([city,items])=>'<section class="citygroup"><h3 class="citytitle">'+icon('pin')+esc(city)+' <small>'+items.length+' listings</small></h3><div class="cards">'+items.map(p=>'<article class="card"><div class="cardtop"><div class="tile">'+icon(types[p.type][1])+'</div><span class="tag '+p.type+'">'+esc(p.brand)+(p.unconfirmed?' · authorization unconfirmed':'')+'</span></div><h3>'+esc(p.name)+'</h3>'+(p.rating?'<div class="garage-rating">★ '+esc(p.rating)+' / 5'+(p.reviews?' · '+p.reviews+' reviews':'')+' · '+esc(p.ratingSource||'Directory')+'</div>':'')+'<div class="addr">'+icon('pin')+'<span>'+esc(p.area+', '+p.city)+'</span></div>'+((nearby||currentPosition)?'<div class="distance">Approx. '+(Number.isFinite(distances.get(p.id))?distances.get(p.id)+' km (postal-area estimate)':'Distance unavailable')+'</div>':'')+'<div class="cardfoot">'+(p.phone?'<a class="phone" href="tel:'+esc(p.phone.replace(/[^+\d]/g,''))+'">'+icon('phone')+esc(p.phone)+'</a>':'<span class="phone">Phone not published</span>')+'<button class="details" data-detail="'+esc(p.id)+'">Details ↗</button></div></article>').join('')+'</div></section>').join('');
document.querySelector('#empty').hidden=!!list.length;
}
function choose(k){active=k;if(['authorized','garage','all'].includes(k)){finderType.value=k;brandText.disabled=k==='garage';}if(k==='garage'||k==='towing'||k==='roadside'){brand='';document.querySelector('#brand').value=''}render()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-type]');if(t)choose(t.dataset.type);const d=e.target.closest('[data-detail]');if(d)details(d.dataset.detail)});
const dialog=document.querySelector('#detail');
function details(id){const p=all().find(x=>x.id===id);if(!p)return;
document.querySelector('#detailbody').innerHTML='<div class="eyebrow muted">'+labels[p.type].toUpperCase()+'</div><h2>'+esc(p.name)+'</h2><p>'+esc(p.area+', '+p.city)+'</p><p>Specialty · '+esc(p.brand)+(p.unconfirmed?' · Authorization unconfirmed':'')+'</p>'+(p.rating?'<p>★ '+esc(p.rating)+' / 5'+(p.reviews?' · '+p.reviews+' reviews':'')+' · '+esc(p.ratingSource||'Directory')+'</p>':'')+'<p>'+ (p.phone?'<a class="call" href="tel:'+esc(p.phone.replace(/[^+\d]/g,''))+'">'+icon('phone')+' Call '+esc(p.phone)+'</a>':'Phone not published in the locator. See the source link.')+'</p><p><a href="'+(p.maps?esc(p.maps):'https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(p.name+' '+p.area+' '+p.city+' Karnataka'))+'" target="_blank" rel="noopener">Open address in Google Maps ↗</a></p>'+(p.source?'<p><a href="'+esc(p.source)+'" target="_blank" rel="noopener">Source: '+esc(p.sourceName)+'</a></p>':'')+'<button class="primary" id="saveProvider">'+(saved.includes(id)?'Remove from saved':'Save provider')+'</button>'+(p.source?'':' <button class="secondary" id="editProvider">Edit</button> <button class="secondary" id="deleteProvider">Delete</button>');
document.querySelector('#saveProvider').onclick=()=>{saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];persist();render();details(id)};
if(!p.source){document.querySelector('#editProvider').onclick=()=>form(p);document.querySelector('#deleteProvider').onclick=()=>{if(confirm('Delete this provider?')){custom=custom.filter(x=>x.id!==id);saved=saved.filter(x=>x!==id);persist();cities();render();dialog.close()}}}
if(!dialog.open)dialog.showModal();
}
function form(p={}){
document.querySelector('#detailbody').innerHTML='<h2>'+(p.id?'Edit provider':'Add a provider')+'</h2><p>Enter contact details you have verified.</p><form id="providerForm"><label>Provider name<input name="name" required></label><label>Category<select name="type"><option value="authorized">Authorized center</option><option value="garage">Private garage</option><option value="towing">Towing service</option></select></label><label>Brand or specialty<input name="brand" required></label><label>Area / address<input name="area" required></label><label>District<select name="district" required><option value="">Select district</option>'+districts.map(d=>'<option>'+esc(d)+'</option>').join('')+'</select></label><label>City / town<input name="city" required></label><label>Phone number<input name="phone" type="tel" required></label><button class="primary">Save provider</button></form>';
const f=document.querySelector('#providerForm');for(const k of ['name','type','brand','area','city','phone','district'])if(p[k])f.elements[k].value=p[k];
f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));for(const k of Object.keys(v))v[k]=v[k].trim();if(Object.values(v).some(x=>!x))return;const item={...v,id:p.id||'local'+Date.now()};custom=[item,...custom.filter(x=>x.id!==item.id)];persist();city='';district='';brand='';locality='';document.querySelector('#brand').value='';document.querySelector('#district').value='';query='';active='authorized';document.querySelector('#search').value='';cities();render();dialog.close()};
if(!dialog.open)dialog.showModal();
}
document.querySelector('#close').onclick=()=>dialog.close();
document.querySelector('#towShortcut').onclick=()=>{city='';district='';brand='';locality='';cities();document.querySelector('#brand').value='';document.querySelector('#district').value='';query='';document.querySelector('#city').value='';document.querySelector('#search').value='';choose('towing')};
document.querySelector('#search').addEventListener('input',e=>{query=e.target.value.trim();render()});
document.querySelector('#city').onchange=e=>{city=e.target.value;locality='';render()};
document.querySelector('#searchBtn').onclick=()=>{query=document.querySelector('#search').value.trim();render()};
document.querySelector('.sectionhead').insertAdjacentHTML('beforeend','<button class="add" id="addProvider">'+icon('plus')+' Add provider</button>');
document.querySelector('#addProvider').onclick=()=>form();
cities();render();

const districtSelect=document.querySelector('#district');
districtSelect.innerHTML='<option value="">All Karnataka districts</option>'+districts.slice().sort().map(d=>'<option>'+esc(d)+'</option>').join('');
districtSelect.onchange=e=>{district=e.target.value;locality='';city='';document.querySelector('#city').value='';cities();render()};
document.querySelector('#liveSearch').onclick=()=>{
const terms=[brand,query,locality,active==='roadside'?'roadside assistance towing':active==='towing'?'vehicle towing':active==='garage'?'car garage':'car service center',city,district,'Karnataka'].filter(Boolean).join(' ');
window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(terms),'_blank','noopener');
};

document.querySelector('#brand').onchange=e=>{brand=e.target.value;render()};

document.querySelector('#locality').onchange=e=>{locality=e.target.value;render()};

function renderBrandHelp(){
const box=document.querySelector('#brandHelp');
box.hidden=active!=='authorized'&&active!=='roadside'&&active!=='towing';
if(box.hidden)return;
const rows=brand?brandAssistance.filter(x=>x[0]===brand):brandAssistance;
const locator=brand&&brandLocators[brand]?'<p><a class="helplink" href="'+esc(brandLocators[brand])+'" target="_blank" rel="noopener">Open '+esc(brand)+' official service or dealer page ↗</a></p>':'';
box.innerHTML=locator+(rows.length?'<details '+(brand?'open':'')+'><summary>Company assistance numbers '+(brand?'· '+esc(brand):'· India-wide')+'</summary><p>These are company helplines. Ask for the nearest workshop or breakdown support. Eligibility and charges may vary.</p><div class="helplines">'+rows.map(([name,phone,kind,url])=>'<div class="helpline"><strong>'+esc(name)+'</strong><span>'+esc(kind)+'</span><a href="tel:'+phone.replace(/\s/g,'')+'">'+icon('phone')+esc(phone)+'</a><a class="helplink" href="'+esc(url)+'" target="_blank" rel="noopener">Source ↗</a></div>').join('')+'</div></details>':'');
}

const useLocation=document.querySelector('#useLocation'),clearLocation=document.querySelector('#clearLocation'),locationStatus=document.querySelector('#locationStatus');
let locationRequest=0;
useLocation.onclick=()=>{
if(!navigator.geolocation){locationStatus.textContent='Location is unavailable in this browser. Select a district or town below.';return}
const request=++locationRequest;
locationStatus.textContent='Requesting your location…';useLocation.disabled=true;
navigator.geolocation.getCurrentPosition(pos=>{
if(request!==locationRequest)return;
currentPosition=[pos.coords.latitude,pos.coords.longitude];
active=finderType.value||'authorized';city='';district='';brand=active==='garage'?'':selectedCompany();locality='';query='';
for(const id of ['city','district','brand','locality','search'])document.querySelector('#'+id).value='';
cities();render();
locationStatus.textContent='Location enabled. Showing service centers nearest first. Distances use approximate postal-area coordinates.';
useLocation.disabled=false;clearLocation.hidden=false;
},err=>{
if(request!==locationRequest)return;
useLocation.disabled=false;
locationStatus.textContent=err.code===1?'Location permission was denied. Enable it in browser settings or enter a place below.':'Could not get your location. Try again or enter a place below.';
},{enableHighAccuracy:false,timeout:15000,maximumAge:60000});
};
clearLocation.onclick=()=>{locationRequest++;currentPosition=null;useLocation.disabled=false;clearLocation.hidden=true;locationStatus.textContent='Location cleared. Select a district or use your device location.';render()};
function clearPositionForFilter(){if(currentPosition){currentPosition=null;locationRequest++;clearLocation.hidden=true;useLocation.disabled=false;locationStatus.textContent='Location cleared. Showing your selected filters.';render();}}
document.querySelector('#district').addEventListener('change',clearPositionForFilter);
document.querySelector('#city').addEventListener('change',clearPositionForFilter);
document.querySelector('#locality').addEventListener('change',clearPositionForFilter);


const manualForm=document.querySelector('#manualLocationForm'),manualTown=document.querySelector('#manualTown');


const placeChoice=document.querySelector('#placeChoice'),choiceLabel=document.querySelector('#placeChoiceLabel');
let choices=[];
manualTown.addEventListener('input',()=>{choices=[];choiceLabel.hidden=true;placeChoice.innerHTML=''});
manualForm.onsubmit=async e=>{
e.preventDefault();const t=manualTown.value.trim();if(!t)return;
const request=++locationRequest;
let rows=/^\d{6}$/.test(t)?(postalPins.get(t)||[]):placeMatches(t),groups=new Map();
for(const r of rows){const d=r[2]||'Karnataka';if(!groups.has(d))groups.set(d,[]);groups.get(d).push(r)}
choices=[...groups.entries()].map(([district,rs])=>({label:t+' · '+district+' · PIN '+rs[0][1],point:medianPoint(rs)}));
let point=knownTown(t),description=point?'Approximate town coordinates.':'Postal-area estimate.';
if(!point&&choices.length>1){
if(choiceLabel.hidden){placeChoice.innerHTML=choices.map((c,i)=>'<option value="'+i+'">'+esc(c.label)+'</option>').join('');choiceLabel.hidden=false;locationStatus.textContent='Several places match. Choose the correct one and select Show nearby options.';return}
point=choices[Number(placeChoice.value)]?.point;
}else if(!point&&choices.length===1){point=choices[0].point;choiceLabel.hidden=true}else if(point){choiceLabel.hidden=true}
if(!point){
locationStatus.textContent='Looking up '+t+' in Karnataka…';
try{
const url='https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=in&limit=5&q='+encodeURIComponent(t+', Karnataka, India');
const response=await fetch(url,{headers:{Accept:'application/json'}});
if(!response.ok)throw new Error('lookup failed');
const results=await response.json();
const match=results.find(r=>r.address&&/karnataka/i.test(r.address.state||''));
if(!match)throw new Error('not found');
point=[Number(match.lat),Number(match.lon)];description='Place found using OpenStreetMap.';
}catch(err){if(request===locationRequest)locationStatus.textContent='Place could not be located. Try a nearby town or PIN code.';return}
}
if(request!==locationRequest)return;
currentPosition=point;active=finderType.value||'authorized';city='';district='';brand=active==='garage'?'':selectedCompany();locality='';query='';
for(const id of ['city','district','brand','locality','search'])document.querySelector('#'+id).value='';
cities();render();clearLocation.hidden=false;useLocation.disabled=false;
locationStatus.textContent='Place: '+t+(brand?' · '+brand:'')+'. '+description+' Results are sorted by estimated distance.';
};

const brandText=document.querySelector('#brandText'),companyNames=document.querySelector('#companyNames');
const companyList=[...new Set([...Object.keys(brandLocators),...brandAssistance.map(x=>x[0]),...all().filter(x=>x.type==='authorized').map(x=>x.brand)])].sort();
companyNames.innerHTML=companyList.map(n=>'<option value="'+esc(n)+'"></option>').join('');
function selectedCompany(){const value=brandText.value.trim();const key=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'').replace(/(motors|cars|india)$/,'');return companyList.find(n=>key(n)===key(value))||value}
brandText.addEventListener('input',()=>{choiceLabel.hidden=true});

if(typeof location!=='undefined'){const initialBrand=new URLSearchParams(location.search).get('brand');if(initialBrand){brandText.value=initialBrand;brand=selectedCompany();active='authorized';render();}}

ratedOnly.addEventListener('change',render);
finderType.addEventListener('change',()=>{brandText.disabled=finderType.value==='garage';});
