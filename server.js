const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'pages', 'index.html'));
});

// Endpoint Utama dengan Bypass Prosedur
app.get('/api/foto/:nim', async (req, res) => {
    const nim = req.params.nim;
    const extensions = ['.JPG', '.jpg'];
    let success = false;

    for (const ext of extensions) {
        if (success) break;
        
        // Kita coba HTTPS dan HTTP jika salah satu diblokir
        const targetUrl = `https://krs.umm.ac.id/Poto/2023/${nim}${ext}`;
        
        try {
            const response = await axios({
                url: targetUrl,
                method: 'GET',
                responseType: 'stream',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
                    'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
                    'Accept-Encoding': 'gzip, deflate, br',
                    'Connection': 'keep-alive',
                    'Host': 'krs.umm.ac.id',
                    'Sec-Fetch-Dest': 'image',
                    'Sec-Fetch-Mode': 'no-cors',
                    'Sec-Fetch-Site': 'cross-site'
                    // Referer sengaja dikosongkan untuk mencoba bypass
                },
                timeout: 8000
            });

            res.setHeader('Content-Type', 'image/jpeg');
            response.data.pipe(res);
            success = true;
        } catch (error) {
            const status = error.response ? error.response.status : 'ERR';
            console.log(`[UMM Check] ${nim}${ext} -> ${status}`);
            
            if (ext === extensions[extensions.length - 1] && !success) {
                res.status(404).send('Not Found');
            }
        }
    }
});

app.listen(PORT, () => {
    console.log(`\n🚀 TracerFoto Berjalan!`);
    console.log(`👉 Akses di: http://localhost:3000`);
    console.log(`📂 Stealth Proxy: Aktif\n`);
});
