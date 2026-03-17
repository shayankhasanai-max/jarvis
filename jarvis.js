let recognition;
let listeningForCommand = false;

const OWNER = "Shayan";

function startJarvis(){
document.getElementById("status").innerText="Listening...";

const SpeechRecognition =
window.SpeechRecognition || window.webkitSpeechRecognition;

recognition=new SpeechRecognition();

recognition.continuous=true;
recognition.interimResults=false;
recognition.lang="en-US";

recognition.start();

recognition.onresult=function(event){
let result=event.results[event.results.length-1];
if(!result.isFinal) return;

let text=result[0].transcript.toLowerCase().trim();
text=text.replace(/[.,!?]/g,"");

console.log("Heard:",text);

if(
text.includes("stop")||
text.includes("jarvis stop")||
text.includes("be quiet")||
text.includes("stop talking")
){
speechSynthesis.cancel();
return;
}

if(speechSynthesis.speaking){
speechSynthesis.cancel();
}

if(listeningForCommand){
processCommand(text);
}
else{
detectWakeWord(text);
}
};

recognition.onend=()=>{
try{ recognition.start(); }catch(e){}
};
}

function detectWakeWord(text){
const wakeRegex=/^(hey jarvis|hello jarvis|ok jarvis|jarvis)/i;
if(wakeRegex.test(text)){
let command=text.replace(wakeRegex,"").trim();
activateJarvis(command);
}
}

function activateJarvis(command){
if(command===""){
speak("Hello "+OWNER+". How can I help you?");
addMessage("Jarvis","Hello "+OWNER+". How can I help you?");
listeningForCommand=true;
return;
}
processCommand(command);
}

function processCommand(command){
addMessage("You",command);

if(command.includes("time")){
let msg="The time is "+new Date().toLocaleTimeString();
speak(msg); addMessage("Jarvis",msg); return;
}

if(command.includes("date")){
let msg="Today is "+new Date().toDateString();
speak(msg); addMessage("Jarvis",msg); return;
}

if(command.startsWith("search")){
let q=command.replace("search","").trim();
window.open("https://www.google.com/search?q="+encodeURIComponent(q));
let msg="Searching Google for "+q;
speak(msg); addMessage("Jarvis",msg); return;
}

if(command.includes("who created you")){
let msg="I was created by "+OWNER;
speak(msg); addMessage("Jarvis",msg); return;
}

askAI(command);
}

async function askAI(command){
try{
const response = await fetch("/api/chat", {
method:"POST",
headers:{ "Content-Type":"application/json" },
body: JSON.stringify({ message: command })
});

const data = await response.json();

let answer =
data?.choices?.[0]?.message?.content ||
"I could not get a response.";

speak(answer);
addMessage("Jarvis",answer);

}catch(error){
speak("AI connection failed");
addMessage("Jarvis","AI connection failed");
}
}

function sendText(){
let input=document.getElementById("chatInput");
let text=input.value.trim();
if(text==="") return;
input.value="";
processCommand(text.toLowerCase());
}

function addMessage(sender,text){
let chat=document.getElementById("chatbox");
let msg=document.createElement("div");
msg.classList.add("message");
msg.classList.add(sender==="You"?"user":"jarvis");
msg.innerHTML="<b>"+sender+":</b> "+text;
chat.appendChild(msg);
chat.scrollTop=chat.scrollHeight;
}

function speak(text){
speechSynthesis.cancel();
let speech=new SpeechSynthesisUtterance(text);
speech.lang="en-US";
speech.rate=1;
speechSynthesis.speak(speech);
}