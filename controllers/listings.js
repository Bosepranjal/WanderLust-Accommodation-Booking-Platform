const Listing = require("../models/listings");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req,res)=>{
    const allListings = await Listing.find({});
    res.render("listings/index.ejs" ,{allListings});
    };

module.exports.renderNewForm = (req,res)=>{   
    res.render("listings/new.ejs");
};

module.exports.showListing = async(req,res)=>{
    let{id}=req.params;
   const listing = await Listing.findById(id).populate({path:"reviews", populate:{path:"author"}}).populate("owner");
   if(!listing){
       req.flash("error", "This listing doesn't exist anymore (or) was deleted.");
       res.redirect("/listings");
   }
   console.log(listing);
   res.render("listings/show.ejs",{listing});
};

module.exports.createListing = async(req,res,next) => {
    // let{title,description,price,image,location,country}=req.body; (use below format for shortening)
      let response = await geocodingClient.forwardGeocode({
           query: req.body.listing.location,
           limit: 1,
        })
        .send();

        let url = req.file.path;
        let filename = req.file.filename;
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = {url,filename};

        newListing.geometry = response.body.features[0].geometry;//storing the coordinates of the location in the database

        let savedListing = await newListing.save();
        // console.log(savedListing);

        req.flash("success", "New Listing Created.");
        res.redirect("/listings");
    };

module.exports.renderEditForm = async(req,res)=>{
    let{id}=req.params;
    const listing = await Listing.findById(id);
    if(!listing){
       req.flash("error", "This listing doesn't exist anymore (or) was deleted.");
       res.redirect("/listings");
   }
    let originalImageUrl = listing.image.url;
    originalImageUrl =  originalImageUrl.replace("/upload", "/upload/ar_1.0,c_fill,w_250/r_max/f_auto/");
    
    res.render("listings/edit.ejs",{listing , originalImageUrl});
};

module.exports.updateListing = async(req,res)=>{
    let{id}=req.params;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});//reconstructing the JS object-->{}

    if(typeof req.file != "undefined"){
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url,filename};
        await listing.save();
    }

    req.flash("success", "Listing Updated.");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteListing = async(req,res)=>{//also known as (destroy-Listing) route
    let{id}=req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "Listing Deleted.");
    res.redirect("/listings");
};