const express = require('express');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Statikus fájlok kiszolgálása a "public" mappából
app.use(express.static(path.join(__dirname, 'public')));

// Nodemailer teszt fiók inicializálása (Ethereal Email)
// Éles környezetben itt a valós SMTP adatok szerepelnének (pl. Gmail, SendGrid)
let transporter;
nodemailer.createTestAccount().then((account) => {
    transporter = nodemailer.createTransport({
        host: account.smtp.host,
        port: account.smtp.port,
        secure: account.smtp.secure,
        auth: {
            user: account.user,
            pass: account.pass,
        },
    });
    console.log('Test email account created. User:', account.user);
});

/**
 * Webhook végpont, amely fogadja a vendég adatait.
 * Szimulálja a 24 órás késleltetést, majd küld egy teszt emailt.
 */
app.post('/api/webhook', (req, res) => {
    const { name, email, visitDate } = req.body;

    if (!name || !email) {
        return res.status(400).json({ error: 'Név és email megadása kötelező!' });
    }

    console.log(`Webhook adat fogadva: ${name} (${email}), Látogatás: ${visitDate}`);
    res.status(200).json({ message: 'A webhook adatot sikeresen fogadtuk. Email ütemezve.' });

    // A valóságban 24 óra: 24 * 60 * 60 * 1000 ms
    // A tesztelés kedvéért most 10 másodpercre (10000 ms) állítjuk
    const delayMs = 10000; 

    setTimeout(async () => {
        try {
            // HTML Email sablon összeállítása az értékelő linkekkel
            const htmlContent = `
                <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: auto;">
                    <h2 style="color: #c9a265;">Kedves ${name}!</h2>
                    <p>Köszönjük, hogy nálunk járt a következő dátumon: <strong>${visitDate || 'nemrég'}</strong>.</p>
                    <p>Reméljük, kiváló élményben volt része! Kérjük, értékelje a látogatását egy 1-től 5-ig terjedő skálán, hogy folyamatosan fejlődhessünk.</p>
                    <div style="margin: 30px 0;">
                        <a href="http://localhost:3000/feedback.html?stars=1&name=${encodeURIComponent(name)}" style="font-size: 24px; text-decoration: none; margin: 0 5px;">⭐</a>
                        <a href="http://localhost:3000/feedback.html?stars=2&name=${encodeURIComponent(name)}" style="font-size: 24px; text-decoration: none; margin: 0 5px;">⭐⭐</a>
                        <a href="http://localhost:3000/feedback.html?stars=3&name=${encodeURIComponent(name)}" style="font-size: 24px; text-decoration: none; margin: 0 5px;">⭐⭐⭐</a>
                        <a href="http://localhost:3000/feedback.html?stars=4&name=${encodeURIComponent(name)}" style="font-size: 24px; text-decoration: none; margin: 0 5px;">⭐⭐⭐⭐</a>
                        <a href="http://localhost:3000/feedback.html?stars=5&name=${encodeURIComponent(name)}" style="font-size: 24px; text-decoration: none; margin: 0 5px;">⭐⭐⭐⭐⭐</a>
                    </div>
                    <p>Kattintson a fenti csillagok egyikére a visszajelzéshez!</p>
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="font-size: 12px; color: #999;">Ez egy automatikusan generált teszt email.</p>
                </div>
            `;

            const info = await transporter.sendMail({
                from: '"Luxus Hotel Rendszer" <noreply@hotel.example.com>',
                to: email,
                subject: 'Hogyan értékelné nálunk tett látogatását?',
                html: htmlContent,
            });

            console.log('--- EMAIL KIKÜLDVE ---');
            console.log('Előnézet (Ethereal URL): %s', nodemailer.getTestMessageUrl(info));
        } catch (error) {
            console.error('Hiba az email küldése során:', error);
        }
    }, delayMs);
});

/**
 * Végpont, amely fogadja a panaszokat (1-3 csillag esetén).
 * JSON fájlba menti őket.
 */
app.post('/api/complaint', (req, res) => {
    const { name, stars, message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Panasz szövege kötelező!' });
    }

    const complaintData = {
        id: Date.now().toString(),
        name: name || 'Ismeretlen vendég',
        stars: stars,
        message: message,
        date: new Date().toISOString()
    };

    const filePath = path.join(__dirname, 'complaints.json');

    // Panasz hozzáfűzése a JSON fájlhoz
    fs.readFile(filePath, 'utf8', (err, data) => {
        let complaints = [];
        if (!err && data) {
            try {
                complaints = JSON.parse(data);
            } catch (e) {
                console.error("Hiba a JSON olvasásakor, új tömböt kezdünk.");
            }
        }

        complaints.push(complaintData);

        fs.writeFile(filePath, JSON.stringify(complaints, null, 2), (err) => {
            if (err) {
                console.error('Hiba a fájl mentésekor:', err);
                return res.status(500).json({ error: 'Nem sikerült elmenteni a panaszt.' });
            }
            console.log('Új panasz elmentve:', complaintData);
            res.status(200).json({ success: true, message: 'Panasz sikeresen elmentve.' });
        });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`A szerver fut a http://localhost:${PORT} címen.`);
});
