const services = [
  {id:"manicure",name:"Маникюр",category:"Ногти",price:1500,duration:60,icon:"✧",tint:"#f2eaff",description:"Аккуратный маникюр и покрытие"},
  {id:"haircut",name:"Стрижка",category:"Волосы",price:1200,duration:45,icon:"✂",tint:"#fcecf1",description:"Форма и лёгкое обновление образа"},
  {id:"care",name:"Уход за лицом",category:"Уход",price:2000,duration:60,icon:"✿",tint:"#eaf5ef",description:"Деликатный уход и сияние кожи"},
  {id:"brows",name:"Оформление бровей",category:"Брови",price:900,duration:30,icon:"⌁",tint:"#fff3e5",description:"Форма, коррекция и укладка"},
  {id:"color",name:"Окрашивание",category:"Волосы",price:4500,duration:150,icon:"◒",tint:"#f0eafa",description:"Обновление цвета и тонирование"},
  {id:"lashes",name:"Ламинирование ресниц",category:"Брови",price:1800,duration:75,icon:"◡",tint:"#eaf0fb",description:"Выразительный взгляд без туши"}
];
const masters = [
  {id:"anna",name:"Анна Смирнова",role:"Nail-мастер",rating:"4.9",initial:"А",color:"#f7e2eb"},
  {id:"maria",name:"Мария Волкова",role:"Стилист",rating:"5.0",initial:"М",color:"#e8e3fb"},
  {id:"elena",name:"Елена Кузнецова",role:"Мастер ухода",rating:"4.9",initial:"Е",color:"#e5f1e9"}
];
let selectedService=null, selectedMaster=null, selectedDate=null, selectedTime=null, activeCategory="Все";
const $=s=>document.querySelector(s);
const money=n=>new Intl.NumberFormat("ru-RU").format(n)+" ₽";
const dateLabel=d=>new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long"}).format(d);
const bookings=()=>JSON.parse(localStorage.getItem("beautyBookings")||"[]");
const saveBookings=b=>localStorage.setItem("beautyBookings",JSON.stringify(b));

function serviceCard(s){return `<article class="service-card" data-service="${s.id}"><div class="service-icon" style="--tint:${s.tint}">${s.icon}</div><h3>${s.name}</h3><div class="service-meta"><span>${s.duration} мин</span><b class="service-price">${money(s.price)}</b></div></article>`}
function renderServices(){
  $("#homeServices").innerHTML=services.slice(0,4).map(serviceCard).join("");
  $("#allServices").innerHTML=services.filter(s=>activeCategory==="Все"||s.category===activeCategory).map(serviceCard).join("");
  $("#categoryFilters").innerHTML=["Все",...new Set(services.map(s=>s.category))].map(c=>`<button class="filter-chip ${c===activeCategory?"active":""}" data-category="${c}">${c}</button>`).join("");
}
function renderNextBooking(){
 const future=bookings().filter(b=>!b.cancelled).sort((a,b)=>a.timestamp-b.timestamp)[0];
 if(!future){$("#nextBooking").innerHTML=`<div class="empty-state"><span>✧</span><p>Пока нет запланированных визитов.</p><button class="text-button" id="emptyBookBtn">Выбрать время →</button></div>`;return}
 $("#nextBooking").innerHTML=`<div class="booking-card"><div class="booking-date">${future.day}<small>${future.month}</small></div><div class="booking-info"><h3>${future.service}</h3><p>${future.time} · ${future.master}</p></div><span class="booking-status">Подтверждена</span></div>`;
}
function renderBookings(){
 const list=bookings().sort((a,b)=>a.timestamp-b.timestamp);
 if(!list.length){$("#bookingList").innerHTML=`<div class="empty-bookings"><span>✧</span><h3>Здесь пока пусто</h3><p>Как только вы создадите запись, она появится здесь.</p><button class="primary-button" id="firstBookingBtn">Записаться <span>→</span></button></div>`;return}
 $("#bookingList").innerHTML=list.map(b=>`<article class="booking-card"><div class="booking-date">${b.day}<small>${b.month}</small></div><div class="booking-info"><h3>${b.service}</h3><p>${b.time} · ${b.master} · ${money(b.price)}</p><p>${b.client||"Ольга"}</p></div><span class="booking-status">${b.cancelled?"Отменена":"Подтверждена"}</span>${b.cancelled?"":`<button class="cancel-button" data-cancel="${b.id}">Отменить</button>`}</article>`).join("");
}
function showView(view){
 document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
 $("#"+view+"View").classList.add("active");
 document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view.replace("View","")));
 $("#crumb-current").textContent=({homeView:"Обзор",servicesView:"Услуги",bookingsView:"Мои записи"})[view];
 if(view==="bookingsView")renderBookings();
 window.scrollTo({top:0,behavior:"smooth"});
}
function openModal(serviceId=null){
 selectedService=services.find(s=>s.id===serviceId)||null;selectedMaster=null;selectedDate=null;selectedTime=null;
 renderModalServices();renderMasters();renderDates();renderTimes();showStep(1);
 $("#bookingModal").classList.add("open");$("#bookingModal").setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
}
function closeModal(){ $("#bookingModal").classList.remove("open");$("#bookingModal").setAttribute("aria-hidden","true");document.body.style.overflow=""; }
function showStep(n){
 document.querySelectorAll(".modal-step").forEach(s=>s.classList.remove("active"));
 $("#step"+({1:"Service",2:"Master",3:"Confirm",4:"Success"}[n])).classList.add("active");
 document.querySelectorAll(".modal-progress span").forEach((s,i)=>s.classList.toggle("active",i<n));
}
function renderModalServices(){
 $("#modalServices").innerHTML=services.map(s=>`<div class="choice-card ${selectedService?.id===s.id?"selected":""}" data-pick-service="${s.id}"><div class="service-icon" style="--tint:${s.tint}">${s.icon}</div><div class="choice-main"><b>${s.name}</b><small>${s.duration} минут · ${s.description}</small></div><span class="choice-price">${money(s.price)}</span><i class="choice-radio"></i></div>`).join("");
 $("#toMaster").disabled=!selectedService;
}
function renderMasters(){
 $("#modalMasters").innerHTML=masters.map(m=>`<div class="master-card ${selectedMaster?.id===m.id?"selected":""}" data-pick-master="${m.id}"><div class="master-avatar" style="background:${m.color}">${m.initial}</div><div><b>${m.name}</b><small>${m.role}</small></div><span class="master-rating">★ ${m.rating}</span></div>`).join("");
 updateNextEnabled();
}
function renderDates(){
 const today=new Date();today.setHours(0,0,0,0);
 const days=Array.from({length:6},(_,i)=>{let d=new Date(today);d.setDate(today.getDate()+i+1);return d});
 $("#dateChoices").innerHTML=days.map(d=>{let key=d.toISOString().slice(0,10);return `<button class="date-chip ${selectedDate===key?"selected":""}" data-date="${key}">${new Intl.DateTimeFormat("ru-RU",{weekday:"short"}).format(d)}<br><b>${d.getDate()}</b></button>`}).join("");
}
function renderTimes(){
 const times=["10:00","11:30","13:00","14:30","16:00","17:30","19:00"];
 $("#timeChoices").innerHTML=times.map(t=>`<button class="time-chip ${selectedTime===t?"selected":""}" data-time="${t}">${t}</button>`).join("");
 updateNextEnabled();
}
function updateNextEnabled(){ $("#toConfirm").disabled=!(selectedMaster&&selectedDate&&selectedTime); }
function selectedDetails(){
 const d=new Date(selectedDate+"T12:00:00");
 return {day:d.getDate(),month:new Intl.DateTimeFormat("ru-RU",{month:"short"}).format(d).replace(".",""),date:dateLabel(d)};
}
function detailsHTML(){
 const d=selectedDetails();
 return `<div class="confirm-row"><span>Услуга</span><b>${selectedService.name}</b></div><div class="confirm-row"><span>Мастер</span><b>${selectedMaster.name}</b></div><div class="confirm-row"><span>Дата</span><b>${d.date}</b></div><div class="confirm-row"><span>Время</span><b>${selectedTime}</b></div><div class="confirm-row"><span>Длительность</span><b>${selectedService.duration} минут</b></div><div class="confirm-row confirm-total"><span>К оплате в салоне</span><b>${money(selectedService.price)}</b></div>`;
}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function bindEvents(){
 const now=new Date();
 $("#welcomeDate").textContent=new Intl.DateTimeFormat("ru-RU",{weekday:"long",day:"numeric",month:"long"}).format(now).toLocaleUpperCase("ru-RU");
 document.addEventListener("click",e=>{
  if(e.target.closest("#firstBookingBtn")){openModal();return}
  const nav=e.target.closest("[data-view]");if(nav){showView(nav.dataset.view+"View");return}
  const go=e.target.closest("[data-go]");if(go){showView(go.dataset.go+"View");return}
  const svc=e.target.closest("[data-service]");if(svc){openModal(svc.dataset.service);return}
  const cat=e.target.closest("[data-category]");if(cat){activeCategory=cat.dataset.category;renderServices();return}
  const pick=e.target.closest("[data-pick-service]");if(pick){selectedService=services.find(s=>s.id===pick.dataset.pickService);renderModalServices();return}
  const master=e.target.closest("[data-pick-master]");if(master){selectedMaster=masters.find(m=>m.id===master.dataset.pickMaster);renderMasters();return}
  const date=e.target.closest("[data-date]");if(date){selectedDate=date.dataset.date;renderDates();return}
  const time=e.target.closest("[data-time]");if(time){selectedTime=time.dataset.time;renderTimes();return}
  const cancel=e.target.closest("[data-cancel]");if(cancel){const list=bookings().map(b=>b.id===cancel.dataset.cancel?{...b,cancelled:true}:b);saveBookings(list);renderBookings();renderNextBooking();toast("Запись отменена");return}
 });
 $("#heroBookBtn").onclick=()=>openModal();
 $("#emptyBookBtn")?.addEventListener("click",()=>openModal());
 $("#firstBookingBtn")?.addEventListener("click",()=>openModal());
 $("#closeModal").onclick=closeModal;
 $("#bookingModal").addEventListener("click",e=>{if(e.target.id==="bookingModal")closeModal()});
 $("#toMaster").onclick=()=>{showStep(2)};
 $("#toConfirm").onclick=()=>{ $("#confirmDetails").innerHTML=detailsHTML();showStep(3)};
 $("#backToMaster").onclick=()=>showStep(2);
 $("#confirmBooking").onclick=()=>{
  const phone=$("#clientPhone").value.trim(),client=$("#clientName").value.trim();
  if(!client){toast("Введите ваше имя");return}
  if(phone && phone.replace(/\D/g,"").length<10){toast("Проверьте номер телефона");return}
  const d=selectedDetails(),date=new Date(selectedDate+"T"+selectedTime+":00");
  const b={id:"bb"+Date.now(),service:selectedService.name,master:selectedMaster.name,price:selectedService.price,time:selectedTime,day:d.day,month:d.month,date:d.date,timestamp:date.getTime(),client,cancelled:false};
  saveBookings([...bookings(),b]);$("#successDetails").innerHTML=detailsHTML();showStep(4);renderNextBooking();
 };
 $("#successDone").onclick=()=>{closeModal();showView("bookingsView");renderBookings()};
 $("#notificationBtn").onclick=()=>toast("Новых уведомлений пока нет");
}
renderServices();renderNextBooking();bindEvents();
