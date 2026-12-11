const express = require("express");
const Event = require("../models/Event");
const { auth, approved } = require("../middleware/auth");
const router=express.Router();
router.get("/",auth,approved,async(req,res,next)=>{try{res.json(await Event.find().populate("organizer","name").sort({startAt:1}).limit(100))}catch(e){next(e)}});
router.post("/",auth,approved,async(req,res,next)=>{try{const {title,description,type,location,startAt}=req.body;if(!title||!description||!startAt)return res.status(400).json({message:"Title, description and start date are required"});const event=await Event.create({title,description,type,location,startAt,organizer:req.user._id});res.status(201).json(event)}catch(e){next(e)}});
router.post("/:id/register",auth,approved,async(req,res,next)=>{try{const event=await Event.findById(req.params.id);if(!event)return res.status(404).json({message:"Event not found"});if(!event.attendees.some(id=>id.equals(req.user._id)))event.attendees.push(req.user._id);await event.save();res.json(event)}catch(e){next(e)}});
module.exports=router;
