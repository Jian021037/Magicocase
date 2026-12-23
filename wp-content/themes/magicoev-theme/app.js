const evMenu={
  "BYD":["Shark 6","Sealion 8","Sealion 7","Sealion 6","Sealion 5","Seal","Seal 6","Seal 6 Touring","Atto 3 EVO","Atto 3","Atto 2 / Atto 2 DM-i","Atto 1","Dolphin","M9"],
  "ZEEKR":["7X","X","7GT"],
  "DENZA":["B5","B8","D9"],
  "OTHER EVS":["JAECOO","GEELY","XPENG","GWM","Tesla","CHERY"]
};
const cms=window.MAGICOEV_CMS||{};
const brands=cms.brands||{};
const products=Array.isArray(cms.products)?cms.products:[];
const materialOptions=Array.isArray(cms.materials)?cms.materials:[];
const categoryOptions=Array.isArray(cms.categories)?cms.categories:[];
Object.entries(cms.translations||{}).forEach(([en,zh])=>{if(zh)zhMap.set(normLabel(en),zh)});
for(const brand of ["BYD","ZEEKR","DENZA"])evMenu[brand]=brands[brand]?evMenu[brand].filter(model=>brands[brand].includes(model)).concat(brands[brand].filter(model=>!evMenu[brand].includes(model))):[];
evMenu["OTHER EVS"]=evMenu["OTHER EVS"].filter(b=>Object.hasOwn(brands,b));
function assetURL(file){const value=String(file||"");if(/^https?:\/\//i.test(value))return value;return (cms.assetBase||"assets/")+value.replace(/^assets\//,"");}
const slides=[
 {title:"Your key.<br>Your style.",desc:"Discover refined key cases and accessories designed around your everyday drive.",image:"suede.webp",caption:"SUEDE-LOOK COLLECTION",alt:"Two charcoal key cases with red stitching and key rings",link:"#shop-car",cta:"FIND YOUR KEY CASE"},
 {title:"Detail is<br>everything.",desc:"Explore precision-inspired metal frames and tactile finishes.",image:"alloy-blue.webp",caption:"METAL FRAME COLLECTION",alt:"Blue leather-look key cases with metal frames",link:"#shop-material",cta:"SHOP BY MATERIAL"},
 {title:"Sport meets<br>everyday.",desc:"Discover carbon-look finishes and matching accessories.",image:"carbon-dark.jpg",caption:"CARBON-LOOK COLLECTION",alt:"Carbon-look protective key case",link:"#shop-material",cta:"EXPLORE MATERIALS"}
];
let activeSlide=0, state={brand:"",model:"",material:"All",category:"",search:"",expanded:false};const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
function showSlide(n){activeSlide=(n+slides.length)%slides.length;const s=slides[activeSlide];$("#heroTitle").innerHTML=t(s.title);$("#heroDescription").textContent=t(s.desc);$("#heroImage").src=assetURL(s.image);$("#heroImage").alt=t(s.alt);$("#heroCaption").textContent=t(s.caption);$("#heroLink").href=s.link;$("#heroLink").textContent=t(s.cta);$$(".dot").forEach((x,i)=>{x.classList.toggle("current",i===activeSlide);x.setAttribute("aria-pressed",i===activeSlide)})}$$(".dot").forEach(b=>b.addEventListener("click",()=>showSlide(+b.dataset.slide)));$("#prev").onclick=()=>showSlide(activeSlide-1);$("#next").onclick=()=>showSlide(activeSlide+1);showSlide(0);
function setBrandOptions(){const current=$("#brandSelect").value;$("#brandSelect").replaceChildren(new Option(t("Select brand"),""));Object.keys(brands).forEach(b=>$("#brandSelect").add(new Option(t(b),b)));$("#brandSelect").value=current}
function setModels(preserve=false){const b=$("#brandSelect").value,old=preserve===true?$("#modelSelect").value:"";$("#modelSelect").replaceChildren(new Option(t(b?"All models":"Select model"),""));$("#modelSelect").disabled=!b||!brands[b]?.length;if(b)brands[b].forEach(m=>$("#modelSelect").add(new Option(t(m),m)));if(old&&brands[b]?.includes(old))$("#modelSelect").value=old}
setBrandOptions();setModels();$("#brandSelect").onchange=()=>setModels();
const reset=(patch={})=>{window.magicoPage?.home();state={brand:"",model:"",material:"All",category:"",search:"",expanded:true,...patch};render();$("#new").scrollIntoView({behavior:"auto"})};
$("#fitForm").onsubmit=e=>{e.preventDefault();reset({brand:$("#brandSelect").value,model:$("#modelSelect").value})};
$$(".car-card").forEach(b=>b.onclick=()=>{let brand=b.dataset.brand;$("#brandSelect").value=brand;setModels();reset({brand})});
$("#allBrands").onclick=()=>{const box=$("#otherBrands");box.hidden=!box.hidden;updateAllBrandsLabel();if(!box.children.length)Object.keys(brands).filter(b=>!$$(".car-card").some(card=>card.dataset.brand===b)).forEach(b=>{let x=document.createElement("button");x.dataset.extraBrand=b;x.textContent=t(b);x.onclick=()=>{$("#brandSelect").value=b;setModels();reset({brand:b})};box.append(x)})};
$$("[data-material]").forEach(b=>b.onclick=()=>reset({material:b.dataset.material}));$$("[data-category]").forEach(b=>b.onclick=()=>reset({category:b.dataset.category}));$$(".browse-all").forEach(b=>b.onclick=()=>reset());$("#showAll").onclick=()=>{if(!state.expanded)reset();else{state={brand:"",model:"",material:"All",category:"",search:"",expanded:false};render();$("#new").scrollIntoView({behavior:"auto"})}};
function updateAllBrandsLabel(){const hidden=$("#otherBrands").hidden;$("#allBrands").innerHTML=t(hidden?"View all brands":"Hide extra brands")+" <span>"+(hidden?"+":"−")+"</span>";$$("[data-extra-brand]").forEach(b=>b.textContent=t(b.dataset.extraBrand))}
function localizedSearchText(p){const src=[p.name,p.nameZh,p.sku,p.description,p.descriptionZh,...(p.brands||[]),...(p.materials||[]),...(p.categories||[])];return [...src,...src.map(x=>zhMap.get(normLabel(x))||x)].join(" ").toLowerCase()}
function keycaseTitle(label){return language==="zh"?t(label)+"钥匙套":label+" Key Cases"}
function escapeHtml(t){return String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){const results=products.filter(p=>(!state.brand||(p.brands||[]).includes(state.brand))&&(!state.model||!(p.models||[]).length||p.models.some(m=>m.brand===state.brand&&m.model===state.model))&&(!state.category||(p.categories||[]).includes(state.category))&&(state.material==="All"||(p.materials||[]).includes(state.material))&&(!state.search||localizedSearchText(p).includes(state.search.toLowerCase())));const filtered=state.brand||state.category||state.material!=="All"||state.search;const visible=state.expanded||filtered?results:results.slice(0,4);
 $("#productTitle").textContent=state.search?t("Search results"):state.brand?(language==="zh"?t(state.brand)+(state.model?" "+t(state.model):"")+" 钥匙套":state.brand+(state.model?" "+state.model:"")+" Key Cases"):state.category?state.category==="Sets"?t("Matching Sets"):state.category==="Key cases"?(state.material!=="All"?keycaseTitle(state.material):t("Key Case Catalogue")):t(state.category):state.material!=="All"?keycaseTitle(state.material):state.expanded?t("Key Case Catalogue"):t("New Arrivals");
 $("#productKicker").textContent=t(state.model?"REFERENCE PRODUCTS · EXACT FIT TO CONFIRM":"DISCOVER THE COLLECTION");
 $("#filterCount").textContent=language==="zh"?"显示 "+visible.length+" / "+results.length+" 款示例":visible.length+" of "+results.length+" examples";$("#filterPills").innerHTML=["All",...materialOptions].map(m=>'<button class="'+(state.material===m?'selected':'')+'" data-filter="'+escapeHtml(m)+'">'+escapeHtml(t(m))+'</button>').join("");$$("[data-filter]").forEach(b=>b.onclick=()=>{state.material=b.dataset.filter;state.expanded=true;render()});$("#emptyState").hidden=visible.length!==0;$("#emptyMessage").textContent=state.brand?(language==="zh"?"暂无 "+t(state.brand)+(state.model?" "+t(state.model):"")+" 的钥匙套示例。具体适配性与可供产品尚待确认。":"No sample key cases have been added for "+state.brand+(state.model?" "+state.model:"")+" yet. Exact compatibility and available products are to be confirmed."):t("No sample products match this selection. Try another brand or material, or browse the full collection.");$("#productGrid").innerHTML=visible.map(p=>'<article class="product-card"><button class="product-image" data-product="'+escapeHtml(p.id)+'" aria-label="'+escapeHtml((language==="zh"?"查看":"View ")+t(p.name))+'"><img loading="lazy" src="'+escapeHtml(assetURL(p.image))+'" alt="'+escapeHtml(t(p.name))+'"></button><div class="product-meta"><small>'+escapeHtml(t(p.brand||p.category))+' · '+escapeHtml(t(p.material))+'</small><h3>'+escapeHtml(t(p.name))+'</h3><div class="swatches" aria-label="'+t("Example color palette")+'">'+(p.colors||[]).map(c=>'<i style="background:'+c+'"></i>').join("")+'</div><button data-product="'+escapeHtml(p.id)+'">'+t("View details")+'</button></div></article>').join("");$$("[data-product]").forEach(b=>b.onclick=()=>openProduct(b.dataset.product));$("#showAll").textContent=t(state.expanded||filtered?"BACK TO NEW ARRIVALS":"EXPLORE ALL KEY CASES"); }
let bag=[];try{const raw=JSON.parse(localStorage.getItem("magicoev-enquiry")||"[]");if(Array.isArray(raw))bag=[...new Set(raw.filter(id=>products.some(p=>p.id===id)))];}catch{}function updateBag(){try{localStorage.setItem("magicoev-enquiry",JSON.stringify(bag))}catch{}$("#bagCount").textContent=bag.length;$("#dialogCount").textContent="("+bag.length+")";$("#bagItems").innerHTML=bag.length?bag.map(id=>{const p=products.find(x=>x.id===id);return '<div class="bag-row"><img src="'+escapeHtml(assetURL(p.image))+'" alt=""><div><strong>'+escapeHtml(t(p.name))+'</strong><small>'+escapeHtml(t(p.brand||p.category))+'</small></div><button data-remove="'+id+'">'+t("Remove")+'</button></div>'}).join(""):"<p>"+t("Your enquiry list is empty. Browse the catalogue to add a product.")+"</p>";$$("[data-remove]").forEach(b=>b.onclick=()=>{bag=bag.filter(id=>id!==b.dataset.remove);updateBag()});$("#clearBag").disabled=!bag.length}
function openProduct(id){const p=products.find(x=>x.id===id);if(!p){reset();return;}$("#productDetail").innerHTML='<div class="details-layout"><img src="'+escapeHtml(assetURL(p.image))+'" alt="'+escapeHtml(t(p.name))+'"><div><p>'+escapeHtml(t(p.brand||p.category))+' · '+escapeHtml(t(p.material))+'</p><h3>'+escapeHtml(t(p.name))+'</h3><p>'+escapeHtml((language==='zh'?(p.descriptionZh||p.description):p.description)||t(p.demo?"Reference product concept. Confirm the original key shape, button configuration and exact compatibility before ordering.":"Confirm the original key shape and exact compatibility before ordering."))+'</p><button id="addEnquiry" class="button primary">'+t(bag.includes(id)?"IN ENQUIRY LIST":"ADD TO ENQUIRY LIST")+'</button><button type="button" class="button outline product-enquire" data-enquiry="product" data-enquiry-product="'+escapeHtml(p.id)+'">'+t("Make an enquiry")+'</button></div></div>';const btn=$("#addEnquiry");btn.disabled=bag.includes(id);btn.onclick=()=>{if(!bag.includes(id))bag.push(id);updateBag();btn.textContent=t("IN ENQUIRY LIST");btn.disabled=true};if(!$("#productDialog").open)$("#productDialog").showModal()}
$("#searchOpen").onclick=()=>{closeCarMenu();closeMobileNav();$("#searchDialog").showModal();$("#searchField").focus()};$("#searchForm").onsubmit=e=>{e.preventDefault();$("#searchDialog").close();reset({search:$("#searchField").value.trim()})};function openBag(){closeCarMenu();closeMobileNav();updateBag();$("#bagDialog").showModal()}$("#bagOpen").onclick=openBag;$("#helpInquiry").onclick=openBag;$("#clearBag").onclick=()=>{bag=[];updateBag()};$("#creditsOpen").onclick=()=>$("#creditsDialog").showModal();$$("[data-close]").forEach(b=>b.onclick=()=>$("#"+b.dataset.close).close());$$("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close()}));$("#menuToggle").onclick=()=>{let open=$("#nav").classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",open);if(!open)closeCarMenu()};
$$("#nav > a").forEach(a=>a.onclick=()=>{closeCarMenu();closeMobileNav();$$("#nav > a").forEach(i=>i.classList.toggle("active",i===a))});
function closeMobileNav(){$("#nav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false")}
/* Uniform full-width dropdowns. Content is intentionally tied to
   existing catalogue previews and fitment / enquiry features. */
const menuDefinitions={
 material:{
  groups:[
   ["CARBON & METAL",[["Carbon-look","filter","Carbon-look"],["Metal alloy","filter","Metal"]]],
   ["LEATHER & SUEDE",[["Leather","filter","Leather"],["Suede-look","filter","Suede-look"]]],
   ["SOFT-TOUCH",[["Silicone","filter","Silicone"]]],
   ["MORE TO SHOP",[["All materials","materials"],["All key cases","keycases"],["Shop by car","allcars"],["New arrivals","new"]]]
  ],
  featured:"FEATURED MATERIALS",
  cards:[
   ["Carbon-look","carbon-dark.jpg","filter","Carbon-look"],["Metal alloy","alloy-blue.webp","filter","Metal"],["Leather","stitched.webp","filter","Leather"],["Silicone","silicone.jpg","filter","Silicone"]
  ]
 },
 accessories:{
  groups:[
   ["KEY ACCESSORIES",[["Keychains & key rings","accessories"],["Metal accessories","filterAccessory","Metal"]]],
   ["MATCHING SETS",[["Key case & keychain","sets"],["Carbon-look sets","filterSets","Carbon-look"]]],
   ["MORE TO SHOP",[["Accessories overview","accessoriesSection"],["All key cases","keycases"],["Shop by material","materials"],["Catalogue","catalogue"]]]
  ],
  featured:"FEATURED ACCESSORIES",
  cards:[
   ["Keychains & key rings","keychain.jpg","accessories"],["Key case & keychain","porsche.jpg","sets"],["Metal key case","alloy-blue.webp","filter","Metal"],["Suede-look key case","suede.webp","filter","Suede-look"]
  ]
 },
 new:{
  groups:[
   ["NEW ARRIVALS",[["View new arrivals","new"],["All key cases","keycases"]]],
   ["EXPLORE MATERIALS",[["Carbon-look","filter","Carbon-look"],["Metal alloy","filter","Metal"],["Leather","filter","Leather"],["Silicone","filter","Silicone"],["Suede-look","filter","Suede-look"]]],
   ["COLLECTIONS",[["Shop by car","allcars"],["Keychains & key rings","accessories"],["Matching sets","sets"],["Full catalogue","all"]]]
  ],
  featured:"NEW ARRIVAL PREVIEWS",
  cards:[
   ["Suede-look stitched case","suede.webp","product","mer-suede"],["Metal frame key case","alloy-blue.webp","product","suz-metal"],["Carbon-look shell","carbon-dark.jpg","product","gac-carbon"],["Colour silicone cover","silicone.jpg","product","toy-silicone"]
  ]
 },
 catalogue:{
  groups:[
   ["PRODUCT CATALOGUE",[["Browse all products","all"],["Key case catalogue","keycases"],["Catalogue overview","catalogue"]]],
   ["FIND YOUR STYLE",[["Shop by car","allcars"],["Shop by material","materials"],["Search catalogue","search"]]],
   ["ACCESSORIES",[["Keychains & key rings","accessories"],["Matching sets","sets"],["Accessories overview","accessoriesSection"]]],
   ["ENQUIRIES",[["Your enquiry list","bag"],["Fitment guide","fitmentFaq"],["How to enquire","enquiryFaq"]]]
  ],
  featured:"EXPLORE THE CATALOGUE",
  cards:[
   ["Key cases","alloy-blue.webp","keycases"],["Material collections","carbon-dark.jpg","materials"],["Keychains","keychain.jpg","accessories"],["Matching sets","porsche.jpg","sets"]
  ]
 },
 help:{
  groups:[
   ["FITMENT GUIDE",[["Choose the right key case","fitmentFaq"],["Find your vehicle","finder"],["Browse all car brands","allcars"]]],
   ["PRODUCT GUIDE",[["Choose a material","materialFaq"],["Explore materials","materials"],["Browse catalogue","all"]]],
   ["ENQUIRIES",[["How to enquire","enquiryFaq"],["Your enquiry list","bag"],["Search products","search"]]]
  ],
  featured:"QUICK HELP",
  cards:[
   ["Find your vehicle","byd.webp","finder"],["Check your key shape","alloy-blue.webp","fitmentFaq"],["Compare materials","carbon-dark.jpg","materialFaq"],["Build an enquiry","suede.webp","bag"]
  ]
 }
};
function runMenuAction(action, value=""){
  closeCarMenu();closeMobileNav();
  if(action==="keycases")reset({category:"Key cases"});
  else if(action==="filter")reset({material:value,category:"Key cases"});
  else if(action==="filterAccessory")reset({category:"Accessories",material:value});
  else if(action==="filterSets")reset({category:"Sets",material:value});
  else if(action==="new"){window.magicoPage?.home();state={brand:"",model:"",material:"All",category:"",search:"",expanded:false};render();$("#new").scrollIntoView({behavior:"auto"})}
  else if(action==="all")reset();
  else if(action==="accessories")reset({category:"Accessories"});
  else if(action==="sets")reset({category:"Sets"});
  else if(action==="product")openProduct(value);
  else if(action==="category")reset({category:value});
  else if(action==="bag")openBag();
  else if(action==="search"){$("#searchDialog").showModal();$("#searchField").focus()}
  else if(action.endsWith("Faq")){window.magicoPage?.home();const d=$("#"+action);if(d){d.open=true;d.scrollIntoView({behavior:"auto",block:"center"})}}
  else {const target={materials:"#shop-material",allcars:"#shop-car",catalogue:"#catalogue",help:"#help",accessoriesSection:"#accessories",finder:".finder"}[action];if(target){window.magicoPage?.home();$(target).scrollIntoView({behavior:"auto"});if(action==="allcars"&&$("#otherBrands").hidden)$("#allBrands").click()}}
}
function makeMenuButton(label,action,value){
  const b=document.createElement("button");b.type="button";b.textContent=label;
  b.addEventListener("click",()=>runMenuAction(action,value));return b
}
const catalogueLinks=menuDefinitions.catalogue.groups[0][1];
categoryOptions.forEach(c=>catalogueLinks.push([c,"category",c]));
materialOptions.filter(m=>!["Carbon-look","Metal","Leather","Silicone","Suede-look"].includes(m)).forEach(m=>menuDefinitions.material.groups[2][1].push([m,"filter",m]));
menuDefinitions.new.cards=products.slice(0,4).map(p=>[p.name,p.image,"product",p.id]);
for(const [key,definition] of Object.entries(menuDefinitions)){
 const root=$("#"+key+"MenuContent");root.style.setProperty("--group-count",definition.groups.length);
 for(const [heading,links] of definition.groups){
   const col=document.createElement("div");col.className="mega-col";
   const h=document.createElement("h2");h.textContent=heading;
   const list=document.createElement("div");list.className="mega-links";
   for(const [label,action,value] of links)list.append(makeMenuButton(label,action,value));
   col.append(h,list);root.append(col)
 }
 const features=document.createElement("div");features.className="mega-popular";
 const h=document.createElement("h2");h.textContent=definition.featured;
 const grid=document.createElement("div");grid.className="popular-model-grid menu-product-grid";
 for(const [label,file,action,value] of definition.cards){
  const b=makeMenuButton("",action,value);b.className="popular-model";
  const visual=document.createElement("span");visual.className="popular-photo";
  const image=document.createElement("img");image.src=assetURL(file);image.alt="";image.loading="lazy";
  visual.append(image);
  const name=document.createElement("span");name.textContent=label;b.append(visual,name);grid.append(b)
 }
 features.append(h,grid);root.append(features)
}
for(const [brand,id] of [["BYD","megaByd"],["ZEEKR","megaZeekr"],["DENZA","megaDenza"]]){
  for(const model of evMenu[brand]){
    const el=document.createElement("button");el.type="button";el.dataset.megaBrand=brand;el.dataset.megaModel=model;el.textContent=brand==="BYD"?model:brand+" "+model;$("#"+id).append(el);
  }
}
for(const brand of evMenu["OTHER EVS"]){const el=document.createElement("button");el.type="button";el.dataset.megaBrand=brand;el.textContent=brand;$("#megaOther").append(el)}
const menuItems=$$("#nav > .nav-car").map(root=>({root,trigger:root.querySelector(".nav-car-trigger"),panel:root.querySelector(".car-mega")}));
let activeMenu=null,pinned=false;
function closeCarMenu(){
  if(activeMenu){
    activeMenu.panel.hidden=true;
    activeMenu.trigger.setAttribute("aria-expanded","false");
    activeMenu.trigger.classList.remove("is-open");
  }
  activeMenu=null;pinned=false
}
function openMega(item,pin=false){
  if(activeMenu!==item){closeCarMenu();activeMenu=item}
  item.panel.hidden=false;item.trigger.setAttribute("aria-expanded","true");item.trigger.classList.add("is-open");pinned=pin
}
for(const item of menuItems){
 item.trigger.addEventListener("click",()=>{if(activeMenu===item&&pinned)closeCarMenu();else openMega(item,true)});
 item.root.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&matchMedia("(min-width:1001px)").matches&&activeMenu!==item)openMega(item,false)});
 item.root.addEventListener("pointerleave",()=>{if(activeMenu===item&&!pinned&&matchMedia("(min-width:1001px)").matches)closeCarMenu()});
 item.root.addEventListener("focusout",e=>{if(activeMenu===item&&e.relatedTarget&&!item.root.contains(e.relatedTarget)&&!item.root.matches(":hover"))closeCarMenu()})
}
document.addEventListener("click",e=>{if(activeMenu&&!activeMenu.root.contains(e.target))closeCarMenu()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&activeMenu){const trigger=activeMenu.trigger;closeCarMenu();trigger.focus()}});
function chooseCar(brand,model=""){$("#brandSelect").value=brand;setModels();$("#modelSelect").value=model;closeCarMenu();closeMobileNav();reset({brand,model})}
$$("[data-mega-brand]").forEach(b=>b.addEventListener("click",()=>chooseCar(b.dataset.megaBrand,b.dataset.megaModel||"")));
$$("[data-mega-action]").forEach(b=>b.addEventListener("click",()=>runMenuAction(b.dataset.megaAction)));
// Capture static labels after the six mega menus have been constructed.
captureTranslation();
function applyLanguage(){
 localizeStatic();$("#filterPills").setAttribute("aria-label",t("Filter products by material"));showSlide(activeSlide);setBrandOptions();setModels(true);updateAllBrandsLabel();render();updateBag();document.dispatchEvent(new CustomEvent("magicoev:language"));
}
$$("[data-language]").forEach(b=>b.addEventListener("click",()=>{
 if(language===b.dataset.language)return;
 language=b.dataset.language;try{localStorage.setItem("magicoev-language",language)}catch{}
 closeCarMenu();applyLanguage();
}));
applyLanguage();

