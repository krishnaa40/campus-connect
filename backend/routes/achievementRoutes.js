const express=require("express");
const Achievement=require("../models/Achievement");
const {auth,approved}=require("../middleware/auth");
const router=express.Router();
router.get("/",auth,async(req,res,next)=>{try{res.json(await Achievement.find({owner:req.user._id}).sort({date:-1,createdAt:-1}))}catch(e){next(e)}});
router.post("/",auth,async(req,res,next)=>{try{const {title,description,organization,date}=req.body;if(!title)return res.status(400).json({message:"Title is required"});res.status(201).json(await Achievement.create({title,description,organization,date,owner:req.user._id}))}catch(e){next(e)}});
module.exports=router;
