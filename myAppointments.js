const socket = io()

let selectedCancelId = null

async function loadMyAppointments(){

const user = JSON.parse(localStorage.getItem("user"))

const res = await fetch(`/api/myAppointments?phone=${user.phone}`)

const appointments = await res.json()

const container = document.getElementById("myAppointmentsContainer")

container.innerHTML = ""

appointments.forEach(a=>{

const card = document.createElement("div")

card.className = "appointment-card"

card.innerHTML = `

<h4>${a.time} ${a.date}</h4>

<p>שירות: ${a.service}</p>

<p>סטטוס: ${a.status}</p>

<button class="danger-btn cancel-btn">בטל</button>

`

card.querySelector(".cancel-btn").onclick = () => {

selectedCancelId = a.id

openCancelModal()

}

container.appendChild(card)

})

}

function openCancelModal(){

document.getElementById("cancelModal").style.display = "flex"

}

function closeCancelModal(){

document.getElementById("cancelModal").style.display = "none"

}

document.getElementById("closeCancelBtn").onclick = closeCancelModal

document.getElementById("confirmCancelBtn").onclick = async ()=>{

await fetch("/api/cancelAppointment",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({
appointmentId:selectedCancelId
})

})

closeCancelModal()

alert("התור בוטל בהצלחה!")

loadMyAppointments()

}

socket.on("update",loadMyAppointments)

loadMyAppointments()