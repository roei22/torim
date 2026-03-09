const express = require("express")
const http = require("http")
const { Server } = require("socket.io")

const app = express()
const server = http.createServer(app)
const io = new Server(server)

app.use(express.json())
app.use(express.static(__dirname))

const PORT = 3000

let appointments = generateAppointments()


app.get("/api/appointments",(req,res)=>{
res.json(appointments)
})


app.post("/api/bookAppointment",(req,res)=>{

const {appointmentId,customerName,phone}=req.body

const appointment=appointments.find(a=>a.id==appointmentId)

if(!appointment){
return res.status(404).json({message:"התור לא נמצא"})
}

if(appointment.status!=="waiting"){
return res.status(400).json({message:"התור כבר תפוס"})
}

appointment.status="booked"
appointment.customerName=customerName
appointment.phone=phone
appointment.bookedAt=Date.now()

io.emit("update")

res.json({message:"התור נקבע"})

})


app.get("/api/myAppointments",(req,res)=>{

const {phone}=req.query

const myAppointments=appointments.filter(a=>a.phone===phone)

res.json(myAppointments)

})


app.post("/api/cancelAppointment",(req,res)=>{

const {appointmentId}=req.body

const appointment=appointments.find(a=>a.id==appointmentId)

if(!appointment){
return res.status(404).json({message:"התור לא נמצא"})
}

appointment.status="waiting"
appointment.customerName=null
appointment.phone=null
appointment.bookedAt=null

io.emit("update")

res.json({message:"התור בוטל"})

})


app.post("/api/startService",(req,res)=>{

const {appointmentId}=req.body

const appointment=appointments.find(a=>a.id==appointmentId)

if(!appointment){
return res.status(404).json({message:"התור לא נמצא"})
}

appointment.status="in_progress"
appointment.startedAt=Date.now()

io.emit("update")

res.json({message:"הטיפול התחיל"})

})


app.post("/api/finishService",(req,res)=>{

const {appointmentId}=req.body

const appointment=appointments.find(a=>a.id==appointmentId)

if(!appointment){
return res.status(404).json({message:"התור לא נמצא"})
}

appointment.status="done"

io.emit("update")

res.json({message:"הטיפול הסתיים"})

})


io.on("connection",(socket)=>{
socket.emit("update")
})


function generateAppointments(){

const services=["haircut","beard","combo"]

let list=[]
let id=1

for(let day=0;day<7;day++){

let date=new Date()
date.setDate(date.getDate()+day)

let dayStr=String(date.getDate()).padStart(2,"0")
let monthStr=String(date.getMonth()+1).padStart(2,"0")
let yearStr=date.getFullYear()

let dateStr=`${dayStr}/${monthStr}/${yearStr}`

for(let h=9;h<=18;h++){

for(let m of [0,30]){

list.push({

id:id++,

date:dateStr,

time:`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`,

service:services[Math.floor(Math.random()*services.length)],

status:"waiting",

customerName:null,
phone:null,

bookedAt:null,
startedAt:null,

serviceDuration:120000

})

}

}

}

return list

}


server.listen(PORT,()=>{
console.log("server running http://localhost:3000")
})