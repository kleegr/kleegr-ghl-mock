"use strict";
/* The recording door is off: Chai has picked the voice (Dec 30, 12:56 AM). This name stays empty and free */
module.exports = (req, res) => { res.statusCode = 404; res.setHeader("content-type", "application/json"); res.end("{\"ok\":false}"); };
