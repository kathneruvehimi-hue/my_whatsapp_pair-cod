const express = require('express');
const { default: makeWASocket, useMultiFileAuthState, delay, fetchLatestBaileysVersion } = require("@whiskeysockets/baileys");
const pino = require('pino');

const app = express();
app.get('/pair', async (req, res) => {
    let phone = req.query.phone;
    if (!phone) return res.json({ error: "Please enter phone number" });
    try {
        const { state, saveCreds } = await useMultiFileAuthState('./auth');
        const { version } = await fetchLatestBaileysVersion();
        const sock = makeWASocket({
            version,
            auth: state,
            logger: pino({ level: "silent" }),
            browser: ["Mac OS", "Chrome", "10.15.7"]
        });
        if (!sock.authState.creds.registered) {
            await delay(1500);
            let code = await sock.requestPairingCode(phone);
            res.json({ code: code });
        }
        sock.ev.on('creds.update', saveCreds);
    } catch (err) { res.json({ error: "Service Error" }); }
});
app.listen(3000, () => console.log("Server Live on Port 3000"));
