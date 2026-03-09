const socket = io()

let appointments = []

let timerInterval = null
let currentStart = null

const waitingCount = document.getElementById("waitingCount")
const currentTimer = document.getElementById("currentTimer")
const barberStatus = document.getElementById("barberStatus")

const waitingContainer = document.getElementById("waitingAppointmentsContainer")

const startBtn = document.getElementById("startServiceBtn")
const finishBtn = document.getElementById("finishServiceBtn")

async function loadAppointments(){

const res = await fetch("/api/appointments")

appointments = await res.json()

render()

}

function formatTime(ms){

let seconds = Math.floor(ms/1000)

let minutes = Math.floor(seconds/60)

let displaySeconds = seconds % 60

return String(minutes).padStart(2,"0")+":"+
String(displaySeconds).padStart(2,"0")

}

function render(){

const waiting = appointments.filter(a=>a.status==="booked")

waitingCount.textContent = waiting.length

renderWaitingList(waiting)

const current = appointments.find(a=>a.status==="in_progress")

if(current){

barberStatus.textContent = "עסוק"

startTimer(current.startedAt)

}else{

barberStatus.textContent = "פנוי"

stopTimer()

}

}

function renderWaitingList(list){

waitingContainer.innerHTML=""

if(list.length===0){

waitingContainer.innerHTML="<p>אין תורים ממתינים</p>"

return

}

list.forEach(a=>{

const card=document.createElement("div")

card.className="appointment-card"

card.innerHTML=`

<h4>${a.customerName}</h4>

<p>טלפון: ${a.phone}</p>

<p>שעה: ${a.time}</p>

<p>שירות: ${a.service}</p>

`

waitingContainer.appendChild(card)

})

}

function startTimer(startedAt){

clearInterval(timerInterval)

currentStart = startedAt

timerInterval = setInterval(()=>{

const diff = Date.now() - currentStart

currentTimer.textContent = formatTime(diff)

},1000)

}

function stopTimer(){

clearInterval(timerInterval)

timerInterval = null

currentTimer.textContent = "00:00"

}

startBtn.onclick = async ()=>{

const next = appointments.find(a=>a.status==="booked")

if(!next) return alert("אין תור להתחיל")

await fetch("/api/startService",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({
appointmentId:next.id
})

})

}

finishBtn.onclick = async ()=>{

const current = appointments.find(a=>a.status==="in_progress")

if(!current) return alert("אין טיפול פעיל")

await fetch("/api/finishService",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({
appointmentId:current.id
})

})

}

socket.on("update",loadAppointments)

loadAppointments()