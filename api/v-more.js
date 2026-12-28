"use strict";
/* The quiet music of the show demo (MUSIC lane). It lies locked beside this door (vw/music.lock, opened by the setting V_MUSIC): the code of this page is open to everybody, the piece belongs to its maker. */
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
let piece = null;
const open = () => { const b = fs.readFileSync(path.join(process.cwd(), "vw/music.lock")), d = crypto.createDecipheriv("aes-256-gcm", Buffer.from(process.env.V_MUSIC || "", "base64"), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]); };
module.exports = (req, res) => {
  try {
    if (req.method !== "GET") { res.statusCode = 405; return res.end(); }
    piece = piece || open(); res.statusCode = 200; res.setHeader("Content-Type", "audio/mpeg"); res.setHeader("Content-Length", String(piece.length)); res.setHeader("Cache-Control", "public, max-age=604800, immutable"); res.end(piece);
  } catch (e) { console.log(JSON.stringify({ door: "music", why: String(e && e.message).slice(0, 160) })); res.statusCode = 404; res.setHeader("Cache-Control", "no-store"); res.end(); }
};
