const monthNames = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const today = new Date(2026, 11, 8);
let viewDate = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedDate = new Date(today);
let remindersOn = true;
let reminderDays = 3;
let events = [
 {id:1,title:"Pembukaan Pengisian KRS",date:"2026-12-10",category:"academic",description:"Mahasiswa dapat mulai mengisi Kartu Rencana Studi untuk semester berikutnya.",reminder:true},
 {id:2,title:"Batas Pembayaran Administrasi",date:"2026-12-12",category:"admin",description:"Batas akhir pembayaran administrasi akademik sesuai ketentuan kampus.",reminder:true},
 {id:3,title:"Seminar Akademik Mahasiswa",date:"2026-12-15",category:"academic",description:"Kegiatan seminar dan pembekalan akademik untuk mahasiswa.",reminder:true},
 {id:4,title:"Penutupan Pengisian KRS",date:"2026-12-18",category:"academic",description:"Periode pengisian KRS ditutup. Pastikan pilihan mata kuliah sudah diperiksa.",reminder:true},
 {id:5,title:"Ujian Akhir Semester",date:"2026-12-21",category:"exam",description:"Pelaksanaan Ujian Akhir Semester sesuai jadwal program studi.",reminder:true},
 {id:6,title:"Batas Pengumpulan Berkas",date:"2026-12-08",category:"admin",description:"Pengumpulan berkas administrasi akademik.",reminder:true},
 {id:7,title:"Pengumuman Hasil Studi",date:"2026-12-08",category:"academic",description:"Informasi pengumuman hasil studi semester berjalan.",reminder:false},
 {id:8,title:"Awal Perkuliahan Semester Baru",date:"2027-01-05",category:"academic",description:"Hari pertama perkuliahan semester baru.",reminder:true}
];
const $ = id => document.getElementById(id);
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const parseDate = s => {const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const formatDate = d => `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
const categoryName = c => ({academic:"Akademik",admin:"Administrasi",exam:"Ujian"}[c]||"Akademik");
function showToast(message){$("toast").textContent=message;$("toast").classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>$("toast").classList.remove("show"),2600)}
function renderCalendar(){
 $("monthLabel").textContent=`${monthNames[viewDate.getMonth()]} ${viewDate.getFullYear()}`;
 const grid=$("calendarGrid");grid.innerHTML="";
 ["Min","Sen","Sel","Rab","Kam","Jum","Sab"].forEach(d=>{const el=document.createElement("div");el.className="day-name";el.textContent=d;grid.appendChild(el)});
 const first=new Date(viewDate.getFullYear(),viewDate.getMonth(),1);
 const start=new Date(first);start.setDate(first.getDate()-first.getDay());
 for(let i=0;i<42;i++){
  const d=new Date(start);d.setDate(start.getDate()+i);const key=dateKey(d);
  const cell=document.createElement("button");cell.className="day-cell";
  if(d.getMonth()!==viewDate.getMonth())cell.classList.add("muted");
  if(key===dateKey(today))cell.classList.add("today");
  if(key===dateKey(selectedDate))cell.classList.add("selected");
  cell.innerHTML=`<span>${d.getDate()}</span>`;
  const dayEvents=events.filter(e=>e.date===key);
  if(dayEvents.length){const dots=document.createElement("div");dots.className="day-dots";[...new Set(dayEvents.map(e=>e.category))].slice(0,3).forEach(c=>{const dot=document.createElement("i");dot.className=c;dots.appendChild(dot)});cell.appendChild(dots)}
  cell.addEventListener("click",()=>{selectedDate=d;renderCalendar();renderSelectedEvents()});grid.appendChild(cell);
 }
 renderSelectedEvents();
}
function renderSelectedEvents(){
 $("selectedDateLabel").textContent=formatDate(selectedDate);
 const list=events.filter(e=>e.date===dateKey(selectedDate));
 $("selectedCount").textContent=`${list.length} agenda`;
 $("selectedEvents").innerHTML=list.length?list.map(e=>`<div class="event-row" data-id="${e.id}"><span class="event-stripe ${e.category}"></span><div><strong>${escapeHtml(e.title)}</strong><small>${categoryName(e.category)} • ${e.reminder?"Pengingat aktif":"Tanpa pengingat"}</small></div></div>`).join(""):'<div class="event-empty">Belum ada agenda pada tanggal ini.</div>';
 document.querySelectorAll(".event-row").forEach(el=>el.addEventListener("click",()=>openDetail(Number(el.dataset.id))));
}
function renderUpcoming(){
 const now=dateKey(today);
 const list=events.filter(e=>e.date>=now).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);
 $("upcomingList").innerHTML=list.map(e=>{const d=parseDate(e.date);return `<div class="upcoming-item" data-id="${e.id}"><div class="date-box"><b>${d.getDate()}</b><small>${monthNames[d.getMonth()].slice(0,3)}</small></div><div><strong>${escapeHtml(e.title)}</strong><small>${formatDate(d)}</small></div><span class="category-pill ${e.category}">${categoryName(e.category)}</span></div>`}).join("")||'<div class="event-empty">Belum ada agenda mendatang.</div>';
 document.querySelectorAll(".upcoming-item").forEach(el=>el.addEventListener("click",()=>openDetail(Number(el.dataset.id))));
 $("totalEvents").textContent=events.length;
 $("upcomingEvents").textContent=events.filter(e=>e.date>=now).length;
 $("activeReminders").textContent=events.filter(e=>e.reminder&&remindersOn).length;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function openDetail(id){const e=events.find(x=>x.id===id);if(!e)return;$("detailTitle").textContent=e.title;$("detailContent").innerHTML=`<div class="detail-line"><b>Tanggal kegiatan</b>${formatDate(parseDate(e.date))}</div><div class="detail-line"><b>Kategori</b>${categoryName(e.category)}</div><div class="detail-line"><b>Keterangan</b><span class="detail-description">${escapeHtml(e.description||"Tidak ada keterangan tambahan.")}</span></div><span class="detail-reminder">${e.reminder&&remindersOn?"✓ Pengingat aktif":"Pengingat tidak aktif"}</span>`;$("detailModal").classList.add("open")}
function openAddModal(){$("eventModal").classList.add("open");$("eventDate").value=dateKey(selectedDate)}
function closeModals(){$("eventModal").classList.remove("open");$("detailModal").classList.remove("open")}
$("prevMonth").addEventListener("click",()=>{viewDate.setMonth(viewDate.getMonth()-1);renderCalendar()});
$("nextMonth").addEventListener("click",()=>{viewDate.setMonth(viewDate.getMonth()+1);renderCalendar()});
$("addEventBtn").addEventListener("click",openAddModal);
$("closeModal").addEventListener("click",closeModals);$("cancelModal").addEventListener("click",closeModals);
$("closeDetail").addEventListener("click",closeModals);$("closeDetailBottom").addEventListener("click",closeModals);
$("eventModal").addEventListener("click",e=>{if(e.target===$("eventModal"))closeModals()});
$("detailModal").addEventListener("click",e=>{if(e.target===$("detailModal"))closeModals()});
$("eventForm").addEventListener("submit",e=>{e.preventDefault();const title=$("eventTitle").value.trim();if(!title)return;const newEvent={id:Date.now(),title,date:$("eventDate").value,category:$("eventCategory").value,description:$("eventDescription").value,reminder:$("eventReminder").checked};events.push(newEvent);selectedDate=parseDate(newEvent.date);viewDate=new Date(selectedDate.getFullYear(),selectedDate.getMonth(),1);e.target.reset();closeModals();renderAll();showToast("Agenda demo berhasil ditambahkan.")});
$("reminderToggle").addEventListener("change",e=>{remindersOn=e.target.checked;renderUpcoming()});
$("reminderDays").addEventListener("change",e=>{reminderDays=Number(e.target.value)});
$("saveReminder").addEventListener("click",()=>{renderUpcoming();showToast(remindersOn?`Pengingat aktif: ${reminderDays} hari sebelumnya.`:"Semua pengingat dinonaktifkan.")});
$("topBell").addEventListener("click",()=>{const active=events.filter(e=>e.reminder&&e.date>=dateKey(today));showToast(`${active.length} agenda memiliki pengingat aktif.`)});
$("showAllEvents").addEventListener("click",()=>{const all=events.slice().sort((a,b)=>a.date.localeCompare(b.date));showToast(`Terdapat ${all.length} agenda dalam kalender demo.`);selectedDate=parseDate(all[0].date);viewDate=new Date(selectedDate.getFullYear(),selectedDate.getMonth(),1);renderCalendar()});
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
function renderAll(){renderCalendar();renderUpcoming()}
renderAll();
