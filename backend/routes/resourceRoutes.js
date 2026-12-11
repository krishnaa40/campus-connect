const express=require("express");
const Resource=require("../models/Resource");
const {auth,approved}=require("../middleware/auth");
const router=express.Router();
router.get("/",auth,approved,async(req,res,next)=>{try{res.json(await Resource.find().populate("owner","name").sort({createdAt:-1}).limit(100))}catch(e){next(e)}});
router.post("/",auth,approved,async(req,res,next)=>{try{const {title,description,type,externalUrl}=req.body;if(!title)return res.status(400).json({message:"Title is required"});const resource=await Resource.create({title,description,type,externalUrl,owner:req.user._id});res.status(201).json(resource)}catch(e){next(e)}});
module.exports=router;
