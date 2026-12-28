const Event = require("../models/Events.js")

exports.getAllEvents = async (req, res) =>{
    
    try{

        const filter = {};
        if (req.query.category){
            filter.category = req.query.category;
        }
        if (req.query.ticketPrice) {
            filter.ticketPrice = req.query.ticketPrice;
        }

        const event = await Event.find(filter);
        res.json(event);
    } catch (error) {
    res.status(500).json({error: error.message});
    }
};

exports.getEventById = async (req, res) =>{
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({error: "Event not found"});
        }
        res.json(event);
    }catch (error) {
        res.status(500).json({error: error.message});
    }
};

exports.createEvent = async (req,res)=>{
    const {title, description, date, location, category, totalSeats, ticketPrice,imageUrl} = req.body;

   try {
    const event = await Event.create({
        title,
        description,
        date,
        location,
        category,
        availableSeats: totalSeats,
        totalSeats,
        ticketPrice,
        imageUrl,
        createdBy: req.user._id
    });
    res.status(201).json(event);
   }catch (error){
    res.status(500).json({error: error.message})
   }
};

exports.updateEvent = async (req,res)=> {
const {title, description, date, location, category, totalSeats, ticketPrice,imageUrl} = req.body;

     try {
    const event = await Event.findByIdAndUpdate(req.params.id,{
        title,
        description,
        date,
        location,
        category,
        totalSeats,
        ticketPrice,
        imageUrl
    },{new: true, runValidators: true});
    if (!event) {
        return res.status(404).json({error: "Event not found"});
    }
    res.json(event);
} catch (error){
    res.status(500).json({error: error.message});
}
};

exports.deleteEvent = async (req, res) =>{
    try {
        const event = await Event.findByIdAndDelete(req.params.id);
        if(!event){
            return res.status(404).json({error: "event not found"});
        }
res.json({ message: "Event deleted successfully" });
    }catch (error){
        res.status(500).json({error: error.message});
    }
    
};
