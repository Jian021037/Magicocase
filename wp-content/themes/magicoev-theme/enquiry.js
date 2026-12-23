/* Shared inquiry routes and forms. The address was supplied by the site owner. */
const enquiryConfig={recipient:window.MAGICOEV_CMS?.recipient||"info@magicocase.com",subject:"MAGICOCASE Inquiry",transport:window.MAGICOEV_CMS?.enquiryEndpoint?"wordpress":"mailto"};
const homeSections=[["shop-car","Shop by Car"],["shop-material","Shop by Material"],["new","New Arrivals"],["accessories","Accessories Collection"],["catalogue","Catalogue"],["help","Help & Fitment"]];
const viewNames={home:"Home",about:"About us",contact:"Contact us"};
let page="home";
const pageFromURL=()=>{const name=new URL(location.href).searchParams.get("view");if(name==="about"||name==="contact")return name; const here=new URL(location.href); for(const [k,v] of Object.entries(window.MAGICOEV_CMS?.pageURLs||{})){if(k==="home")continue;const u=new URL(v);if(here.pathname===u.pathname&&here.searchParams.get("page_id")===u.searchParams.get("page_id"))return k}return "home"};
function updatePageTitle(){document.title=page==="home"?t("MagicoEV | Automotive Key Cases & Accessories"):t("MagicoEV | "+viewNames[page])}
function showPage(next,{push=true,scroll=true}={}){
 if(!Object.hasOwn(viewNames,next))next="home";
 const changed=next!==page;page=next;
 for(const view of Object.keys(viewNames))$("#"+view+"Main").hidden=view!==page;
 $$("#nav>a").forEach(a=>a.classList.toggle("active",page==="home"));
 $$("[data-page-link]").forEach(a=>{if(a.dataset.pageLink===page)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 closeCarMenu();closeMobileNav();
 if(push&&changed){
  const url=new URL(window.MAGICOEV_CMS?.homeURL||location.href);url.hash="";if(page==="home")url.searchParams.delete("view");else url.searchParams.set("view",page);
  history.pushState({page},"",url);
 }
 updatePageTitle();
 if(scroll)window.scrollTo({top:0,behavior:"auto"});
 if(page==="contact")setContext($('[data-enquiry-form="contact"]'),"Contact us",[]);
}
window.magicoPage={home(){if(page!=="home")showPage("home",{scroll:false})}};
document.addEventListener("click",event=>{
 const link=event.target.closest("a");
 if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 if(link.dataset.pageLink){event.preventDefault();showPage(link.dataset.pageLink);return;}
 if(link.getAttribute("href")?.startsWith("#")&&page!=="home"){showPage("home",{scroll:false});}
},true);
window.addEventListener("popstate",()=>{showPage(pageFromURL(),{push:false,scroll:!location.hash});if(page==="home"&&location.hash){const target=document.getElementById(location.hash.slice(1));target?.scrollIntoView({behavior:"auto"})}});
const forms=$$("[data-enquiry-form]");
const enquiryDialog=$("#enquiryDialog");
function currentSource(){
 if(page!=="home")return viewNames[page];
 const target=homeSections.find(([id])=>{const r=$("#"+id).getBoundingClientRect();return r.top<innerHeight*.42&&r.bottom>innerHeight*.42});
 return target?target[1]:"Home"
}
function formProducts(form){
 try{return JSON.parse(form.dataset.productIds||"[]").map(id=>products.find(p=>p.id===id)).filter(Boolean)}catch{return []}
}
function contextTitle(form){
 const source=form.dataset.contextSource||"General enquiry";
 const ps=formProducts(form);
 if(source==="Product enquiry"&&ps.length===1)return t(ps[0].name);
 return t(source)
}
function renderContext(form){
 form.querySelector("[data-context-title]").textContent=contextTitle(form);
 const productEl=form.querySelector("[data-context-products]"),ps=formProducts(form);
 productEl.hidden=!ps.length;
 productEl.textContent=ps.length?t("Selected products")+": "+ps.map(p=>t(p.name)).join(", "):"";
}
function setContext(form,source,ids){
 form.dataset.contextSource=source;form.dataset.productIds=JSON.stringify(ids);
 const p=formProducts(form)[0],vehicle=form.elements.vehicle;
 const vehicleValue=source==="Product enquiry"&&p?.brand?p.brand:(source!=="Contact us"&&state.brand?state.brand+(state.model?" "+state.model:""):"");
 // Preserve details the visitor typed; only update an automatically-filled vehicle value.
 if(!vehicle.value||vehicle.value===vehicle.dataset.autoValue){vehicle.value=vehicleValue;vehicle.dataset.autoValue=vehicleValue}
 renderContext(form);form.querySelector(".email-fallback").href=mailURL(fieldsForEmail(form))
}
function openEnquiry(source="current",productId=""){
 if(source==="current")source=currentSource();
 const ids=source==="product"?[productId]:source==="Enquiry list"?[...bag]:[];
 if(source==="product")source="Product enquiry";
 closeCarMenu();closeMobileNav();
 $$("dialog[open]").forEach(d=>{if(d!==enquiryDialog)d.close()});
 const form=$('[data-enquiry-form="modal"]');
 setContext(form,source,ids);setStatus(form,"");
 if(!enquiryDialog.open)enquiryDialog.showModal();
}
document.addEventListener("click",event=>{
 const b=event.target.closest("[data-enquiry]");
 if(b)openEnquiry(b.dataset.enquiry,b.dataset.enquiryProduct||"");
});
function fieldsForEmail(form){
 const f=new FormData(form),ps=formProducts(form);
 const clean=name=>String(f.get(name)||"").trim();
 return {
 name:clean("name"),email:clean("email"),company:clean("company"),phone:clean("phone"),vehicle:clean("vehicle"),quantity:clean("quantity"),message:clean("message"),
 source:form.dataset.contextSource||"General enquiry",
 products:ps.map(p=>p.name+" ("+p.id+")").join("; "),
 language:language==="zh"?"Chinese":"English"
 };
}
function mailURL(data){
 const subject=enquiryConfig.subject+(data.products?" - "+data.products.split("; ")[0]:" - "+data.source);
 const lines=["Name: "+data.name,"Email: "+data.email];
 if(data.company)lines.push("Company: "+data.company);
 if(data.phone)lines.push("Phone / WhatsApp: "+data.phone);
 if(data.vehicle)lines.push("Vehicle: "+data.vehicle);
 if(data.quantity)lines.push("Quantity: "+data.quantity);
 lines.push("Source: "+data.source);
 if(data.products)lines.push("Selected products: "+data.products);
 lines.push("Language: "+data.language,"","Message:",data.message);
 return "mailto:"+enquiryConfig.recipient+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(lines.join("\r\n"))
}
function setStatus(form,key,error=false){
 const el=form.querySelector("[data-form-status]");
 el.dataset.statusKey=key;el.hidden=!key;el.classList.toggle("error",error);
 el.textContent=key?t(key):"";
}
function refreshForm(form){
 renderContext(form);
 form.querySelector("[data-transport-note]").textContent=t(enquiryConfig.transport==="wordpress"?"Your enquiry will be stored securely in our WordPress administration and sent to our enquiry mailbox.":"Your email app sends the form to info@magicocase.com. We do not store form details on this site.");
 const submit=form.querySelector("[data-send-button]");submit.textContent=t(submit.disabled?"Submitting…":"SEND ENQUIRY");
 form.querySelector(".email-fallback").href=mailURL(fieldsForEmail(form));const status=form.querySelector("[data-form-status]");if(status.dataset.statusKey)status.textContent=t(status.dataset.statusKey);
}
async function submitEnquiry(form){
 if(form.dataset.busy==="true"||!form.reportValidity())return;
 const data=fieldsForEmail(form);
 const emailLink=form.querySelector(".email-fallback");emailLink.href=mailURL(data);
 if(enquiryConfig.transport==="mailto"){
  setStatus(form,"Your email draft is ready. Please press Send in your email app to complete the enquiry.");
  location.href=mailURL(data);return;
 }
 const button=form.querySelector("[data-send-button]");
 form.dataset.busy="true";button.disabled=true;button.textContent=t("Submitting…");setStatus(form,"");
 try{
  const payload={name:data.name,email:data.email,company:data.company,phone:data.phone,vehicle:data.vehicle,quantity:data.quantity,message:data.message,source:data.source,products:data.products,language:data.language,consent:form.elements.consent.checked,website:""};
  const response=await fetch(window.MAGICOEV_CMS.enquiryEndpoint,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});
  const result=await response.json();
  if(response.ok&&result.success===true){setStatus(form,result.mailAccepted?"Your enquiry was saved and submitted for email delivery. Thank you.":"Your enquiry was saved. Email notification could not be queued; you may email us directly.");}

  else throw new Error("Form submission rejected");
 }catch{setStatus(form,"We could not submit your enquiry. Please try again or email us directly.",true)}
 finally{form.dataset.busy="false";button.disabled=false;button.textContent=t("SEND ENQUIRY")}
}
forms.forEach(form=>{
 setContext(form,form.dataset.enquiryForm==="contact"?"Contact us":"General enquiry",[]);
 form.addEventListener("submit",event=>{event.preventDefault();submitEnquiry(form)});
 form.addEventListener("input",()=>{const data=fieldsForEmail(form);form.querySelector(".email-fallback").href=mailURL(data)});
 refreshForm(form)
});
document.addEventListener("magicoev:language",()=>{updatePageTitle();forms.forEach(refreshForm)});
showPage(pageFromURL(),{push:false,scroll:false});
