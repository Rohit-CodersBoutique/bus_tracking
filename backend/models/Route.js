const mongoose = require("mongoose");

const stopSchema = new mongoose.Schema({
  name: String,
  lat: Number,
  lon: Number
});

const routeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    stops: [stopSchema], // list of stops along the route
    polyline: { type: String } // optional encoded polyline for maps
  },
  { timestamps: true }
);

module.exports = mongoose.model("Route", routeSchema);
