require("dotenv").config();
const express=require("express"), mongoose=require("mongoose"), path=require("path");
const app=express(), PORT=process.env.PORT||3000;
app.use(express.json()); app.use(express.urlencoded({extended:true}));
app.use(express.static(path.join(__dirname,"public")));

const projectSchema=new mongoose.Schema({
 title:String,description:String,tech:[String],github:String,link:String,featured:Boolean
},{timestamps:true});
const messageSchema=new mongoose.Schema({name:String,email:String,message:String},{timestamps:true});
const Project=mongoose.model("Project",projectSchema), Message=mongoose.model("Message",messageSchema);

const seed=[
 {title:"Sign Language Translator",description:"Computer-vision project that detects hand gestures through a camera and converts recognized gestures into readable text.",tech:["Python","OpenCV","MediaPipe","Computer Vision"],github:"https://github.com/",featured:true},
 {title:"ABTalks Challenge Platform",description:"Responsive student-focused platform concept for daily coding challenges, progress streaks and project submissions.",tech:["HTML","CSS","JavaScript","Node.js"],github:"https://github.com/",featured:true},
 {title:"Cloud Learning Lab",description:"Hands-on AWS learning project covering cloud concepts, networking, security, monitoring and scalable infrastructure.",tech:["AWS","Cloud","Linux"],github:"https://github.com/",featured:false}
];
let connected=false, memoryProjects=[...seed], memoryMessages=[];
(async()=>{try{
 if(process.env.MONGODB_URI){await mongoose.connect(process.env.MONGODB_URI);connected=true;
 if(await Project.countDocuments()===0) await Project.insertMany(seed); console.log("MongoDB connected.");
 } else console.log("No MONGODB_URI: demo mode.");
}catch(e){console.log("MongoDB unavailable: demo mode.");}})();

app.get("/api/projects",async(req,res)=>{try{
 const projects=connected?await Project.find().sort({featured:-1,createdAt:-1}):memoryProjects;
 res.json({success:true,source:connected?"mongodb":"demo",projects});
}catch(e){res.status(500).json({success:false,message:"Unable to load projects."});}});

app.post("/api/projects",async(req,res)=>{try{
 const d={title:req.body.title,description:req.body.description,
 tech:Array.isArray(req.body.tech)?req.body.tech:String(req.body.tech||"").split(",").map(x=>x.trim()).filter(Boolean),
 github:req.body.github||"https://github.com/",link:req.body.link||"#projects",featured:!!req.body.featured};
 if(!d.title||!d.description)return res.status(400).json({success:false,message:"Title and description are required."});
 const project=connected?await Project.create(d):(memoryProjects.push(d),d);
 res.status(201).json({success:true,project});
}catch(e){res.status(500).json({success:false,message:"Unable to create project."});}});

app.post("/api/contact",async(req,res)=>{try{
 const {name,email,message}=req.body;
 if(!name||!email||!message)return res.status(400).json({success:false,message:"Please complete all fields."});
 connected?await Message.create({name,email,message}):memoryMessages.push({name,email,message,createdAt:new Date()});
 res.json({success:true,message:"Thanks! Your message has been received."});
}catch(e){res.status(500).json({success:false,message:"Unable to send message."});}});

app.get("/api/health",(req,res)=>res.json({status:"ok",database:connected?"MongoDB connected":"demo mode"}));
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT,()=>console.log(`Portfolio: http://localhost:${PORT}`));