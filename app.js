const $=id=>document.getElementById(id);
const STORE="nexus-ai-chats-v03";
let chats=[];
let activeId=null;
let busy=false;

function readChats(){
  try {
    const value=JSON.parse(localStorage.getItem(STORE)||"[]");
    return Array.isArray(value)?value.filter(c=>c&&typeof c.id==="string"&&Array.isArray(c.messages)):[];
  } catch { return []; }
}
chats=readChats();
const makeId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function save(){
  try { localStorage.setItem(STORE,JSON.stringify(chats)); renderHistory(); }
  catch { toast("Не удалось сохранить историю на устройстве."); }
}
function current(){return chats.find(c=>c.id===activeId);}
function toast(message){
  const e=$("toast");
  if(!e)return;
  e.textContent=message;
  e.classList.add("show");
  setTimeout(()=>e.classList.remove("show"),2600);
}
function renderHistory(){
  const list=$("historyList");
  if(!list)return;
  list.innerHTML="";
  [...chats].reverse().forEach(chat=>{
    const button=document.createElement("button");
    button.className="history-entry";
    button.textContent=chat.title||"Новый диалог";
    button.onclick=()=>openChat(chat.id);
    list.append(button);
  });
}
function addMessage(role,text){
  const area=$("messages");
  const row=document.createElement("div");
  row.className="message "+role;
  const avatar=document.createElement("div");
  avatar.className="message-avatar";
  avatar.textContent=role==="user"?"Я":"N";
  const bubble=document.createElement("div");
  bubble.className="bubble";
  bubble.textContent=text;
  row.append(avatar,bubble);
  area.append(row);
  $("chatArea").scrollTop=$("chatArea").scrollHeight;
  return row;
}
function renderChat(){
  $("messages").innerHTML="";
  const chat=current();
  $("welcome").style.display=chat&&chat.messages.length?"none":"flex";
  if(chat)chat.messages.forEach(message=>addMessage(message.role,message.text));
}
function openChat(id){
  activeId=id;
  renderChat();
  $("sidebar").classList.remove("open");
}
function newChat(){
  activeId=null;
  $("messages").innerHTML="";
  $("welcome").style.display="flex";
  $("messageInput").value="";
  $("sidebar").classList.remove("open");
}
function setBusy(value){
  busy=value;
  $("sendButton")?.toggleAttribute("disabled",value);
  $("messageInput").disabled=value;
}
async function send(text){
  text=text.trim();
  if(!text||busy)return;
  if(!current()){
    const chat={id:makeId(),title:text.slice(0,34),messages:[]};
    chats.push(chat);
    activeId=chat.id;
  }
  const chat=current();
  chat.messages.push({role:"user",text});
  addMessage("user",text);
  $("welcome").style.display="none";
  $("messageInput").value="";
  save();
  const waiting=addMessage("assistant","NEXUS подключается к AI-ядру…");
  setBusy(true);
  try{
    const messages=chat.messages.slice(-12).map(m=>({
      role:m.role,
      content:m.text
    }));
    const response=await fetch("/api/chat",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({messages})
    });
    let data;
    try{data=await response.json();}
    catch{throw new Error("Сервер AI пока не опубликован.")}
    if(!response.ok)throw new Error(data.error||"AI-сервис временно недоступен.");
    if(typeof data.reply!=="string"||!data.reply.trim())throw new Error("Сервер не вернул ответ.");
    waiting.querySelector(".bubble").textContent=data.reply;
    chat.messages.push({role:"assistant",text:data.reply});
    save();
  }catch(error){
    const message=error instanceof TypeError
      ?"Не удалось связаться с AI-сервером. Интерфейс работает, но серверное ядро ещё нужно развернуть."
      :error.message;
    waiting.querySelector(".bubble").textContent=message;
    waiting.querySelector(".bubble").classList.add("error-message");
  }finally{
    setBusy(false);
    $("messageInput").focus();
  }
}
$("chatForm").addEventListener("submit",event=>{
  event.preventDefault();
  send($("messageInput").value);
});
$("messageInput").addEventListener("keydown",event=>{
  if(event.key==="Enter"&&!event.shiftKey){
    event.preventDefault();
    $("chatForm").requestSubmit();
  }
});
$("newChat").onclick=newChat;
$("menuButton").onclick=()=>$("sidebar").classList.toggle("open");
$("historyNav").onclick=()=>toast("Твои диалоги находятся слева.");
$("memoryNav").onclick=()=>toast("Модуль памяти хранит заметки локально на этом устройстве.");
$("knowledgeNav").onclick=()=>toast("База знаний хранит материалы локально на этом устройстве.");
$("settingsButton").onclick=()=>toast("Настройки и резервное копирование доступны в этом прототипе.");
document.querySelectorAll(".suggestion").forEach(button=>{
  button.onclick=()=>send(button.dataset.prompt);
});
renderHistory();
if(chats.length)openChat(chats[chats.length-1].id);
if("serviceWorker"in navigator&&location.protocol.startsWith("http")){
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
