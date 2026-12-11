const express = require("express");
const Community = require("../models/Community");
const { auth, approved } = require("../middleware/auth");
const router = express.Router();
router.get("/", auth, approved, async (req,res,next)=>{try{res.json(await Community.find().populate("owner","name").sort({createdAt:-1}).limit(100))}catch(e){next(e)}});
router.post("/", auth, approved, async (req,res,next)=>{try{const {name,description,department,privacy}=req.body;if(!name||!description)return res.status(400).json({message:"Name and description are required"});const group=await Community.create({name,description,department,privacy,owner:req.user._id,members:[req.user._id],moderators:[req.user._id]});res.status(201).json(group)}catch(e){next(e)}});
router.post("/:id/join", auth, approved, async (req,res,next)=>{try{const group=await Community.findById(req.params.id);if(!group)return res.status(404).json({message:"Community not found"});if(!group.members.some(id=>id.equals(req.user._id)))group.members.push(req.user._id);await group.save();res.json(group)}catch(e){next(e)}});
router.delete("/:id/leave", auth, approved, async (req,res,next)=>{try{const group=await Community.findById(req.params.id);if(!group)return res.status(404).json({message:"Community not found"});group.members.pull(req.user._id);await group.save();res.json(group)}catch(e){next(e)}});
module.exports=router;
