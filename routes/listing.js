const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema ,reviewSchema} =require("../Schema.js");
const Listing = require("../models/listing.js");
const {isLoggedIn} = require("../middleware.js");


const validatelisting = (req,res,next) =>{
  let {error} = listingSchema.validate(req.body);
 
  if(error){
    let errmsg = error.details.map((el) => el.message).join(","); 
    throw new ExpressError(400,errmsg);
  }else{
    next();
  }
}


// index route

router.get("/",async (req, res) => {
 const allListings = await Listing.find({});
 res.render("listings/index.ejs",{allListings});
});

//New Route
router.get("/new",isLoggedIn, (req, res) => {
  
  res.render("listings/new.ejs");
});

//Show Route
router.get("/:id", async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate("reviews").populate("owner");
  res.render("listings/show.ejs", { listing });
});

//Create Route
router.post("/",validatelisting ,wrapAsync( async (req, res) => {
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id
  await newListing.save();
  req.flash("success","New Listing Created !");
  res.redirect(`/listings/${newListing._id}`);
}));

//Edit Route
router.get("/:id/edit",isLoggedIn, wrapAsync( async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listings/edit.ejs", { listing });
}));

//Update Route
router.put("/:id",isLoggedIn,validatelisting ,wrapAsync( async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    req.flash("success"," Listing Updated !");
  res.redirect(`/listings/${id}`);
}));

//Delete Route
router.delete("/:id",isLoggedIn,wrapAsync( async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
    req.flash("success"," Listing Deleated !");
  // console.log(deletedListing);
  res.redirect("/listings");
}));

module.exports = router;