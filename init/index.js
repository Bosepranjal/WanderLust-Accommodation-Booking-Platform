const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listings.js");

const Mongo_URL ='mongodb://127.0.0.1:27017/wanderlust';

main().then(()=>{
    console.log("connected to DB");
}).catch(err => console.log(err));

async function main(){
    await mongoose.connect(Mongo_URL);
}

const initDB = async ()=>{ 
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj) => ({...obj, owner: '68937d1fba0ac52a4f3ec5ec'}));//in this way way ..listings will belong to a single user(owner) via its id & only he can modify(edit/delete) it .
    await Listing.insertMany(initData.data);
    console.log("data was initialized.");
};

initDB();