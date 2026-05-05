// Data Source Obfuscated (Base64)
const _0x5a12 = "aHR0cHM6Ly9rcnMudW1tLmFjLmlkL1BvdG8vMjAyMy8=";
const baseUrl = atob(_0x5a12); 
let currentNumber = 1;
const maxErrors = 20;
let errorCount = 0;
let successCount = 0;
let totalErrorCount = 0;
let isRunning = false;
let maxScrapeLimit = 50;

const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const btnText = document.getElementById('btn-text');
const statusText = document.getElementById('status-text');
const gallery = document.getElementById('gallery');
const statsContainer = document.getElementById('stats-container');
const statSuccess = document.getElementById('stat-success');
const statError = document.getElementById('stat-error');
const statCurrent = document.getElementById('stat-current');
const searchBtn = document.getElementById('search-btn');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');

// Theme Toggle
const themeToggle = document.getElementById('theme-toggle');
const sunIcon = document.getElementById('sun-icon');
const moonIcon = document.getElementById('moon-icon');

if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light-mode');
    sunIcon.classList.remove('hidden');
    moonIcon.classList.add('hidden');
}

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    sunIcon.classList.toggle('hidden');
    moonIcon.classList.toggle('hidden');
});

document.addEventListener('contextmenu', e => e.preventDefault());
document.onkeydown = function(e) {
    if (e.keyCode == 123) return false;
    if (e.ctrlKey && e.shiftKey && e.keyCode == 'I'.charCodeAt(0)) return false;
    if (e.ctrlKey && e.shiftKey && e.keyCode == 'J'.charCodeAt(0)) return false;
    if (e.ctrlKey && e.keyCode == 'U'.charCodeAt(0)) return false;
};

const galleryControls = document.getElementById('gallery-controls');
const gallerySearch = document.getElementById('gallery-search');
const gallerySort = document.getElementById('gallery-sort');

function openLightbox(src, title) {
    lightboxImg.src = src;
    lightboxCaption.innerText = title;
    lightbox.classList.add('active');
}

function closeLightbox() {
    lightbox.classList.remove('active');
}

lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
});

// Fungsi Utama untuk Menyembunyikan Link (Masking)
async function getMaskedImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous"; // Mencoba akses anonim
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            try {
                resolve(canvas.toDataURL('image/jpeg'));
            } catch (e) {
                // Jika CORS memblokir canvas, gunakan URL asli (sebagai fallback terakhir)
                resolve(url); 
            }
        };
        img.onerror = () => reject();
        img.src = url;
    });
}

stopBtn.addEventListener('click', () => {
    isRunning = false;
    stopBtn.classList.add('hidden');
    startBtn.disabled = false;
    startBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    btnText.innerText = "Mulai Lagi";
    statusText.innerHTML = `<span class="text-yellow-400 font-bold">Dihentikan oleh pengguna.</span>`;
});

startBtn.addEventListener('click', () => {
    if (!isRunning) {
        const baseNimInput = document.getElementById('base-nim').value.trim();
        const limitInput = parseInt(document.getElementById('max-limit').value);
        if (!baseNimInput) return alert("NIM Dasar harus diisi!");
        if (isNaN(limitInput) || limitInput <= 0) return alert("Batas harus angka > 0!");

        maxScrapeLimit = limitInput;
        isRunning = true;
        currentNumber = 1;
        successCount = 0;
        totalErrorCount = 0;
        errorCount = 0;
        gallery.innerHTML = '';
        statSuccess.innerText = '0';
        statError.innerText = '0';
        galleryControls.classList.add('hidden');
        statsContainer.children[3].querySelector('.flex').innerHTML = '<div class="loader"></div>';
        startBtn.disabled = true;
        startBtn.classList.add('opacity-50', 'cursor-not-allowed');
        stopBtn.classList.remove('hidden');
        btnText.innerText = "Processing...";
        statsContainer.classList.remove('hidden');
        loadNextImage(baseNimInput);
    }
});

function loadNextImage(baseNim) {
    if (!isRunning) return;
    let seq = currentNumber.toString().padStart(3, '0');
    let nim = `${baseNim}${seq}`;
    let url = `${baseUrl}${nim}.JPG`;

    statCurrent.innerText = `#${seq}`;
    statusText.innerHTML = `<span class="text-blue-400 animate-pulse">Menyinkronkan data mahasiswa...</span>`;

    let img = new Image();
    img.src = url;

    img.onload = async function () {
        errorCount = 0;
        successCount++;
        statSuccess.innerText = successCount;

        // Masking: Ubah link UMM menjadi Data URL (Base64)
        let displayUrl = url;
        try {
            displayUrl = await getMaskedImage(url);
        } catch (e) {
            console.warn("Masking failed, using direct link");
        }

        const card = document.createElement('div');
        card.className = "glass rounded-2xl overflow-hidden card-hover transition-all duration-300 p-2 group";
        const imgContainer = document.createElement('div');
        imgContainer.className = "relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-800 mb-3 cursor-zoom-in";
        imgContainer.onclick = () => openLightbox(displayUrl, nim);

        const imgElem = document.createElement('img');
        imgElem.src = displayUrl;
        imgElem.className = "w-full h-full object-cover group-hover:scale-110 transition-transform duration-500";
        imgElem.alt = nim;

        const badge = document.createElement('div');
        badge.className = "absolute top-2 right-2 bg-blue-600/80 backdrop-blur-md text-[10px] font-bold px-2 py-1 rounded-lg border border-white/10";
        badge.innerText = "2023";

        const label = document.createElement('div');
        label.className = "text-sm font-bold text-center text-slate-300 font-mono tracking-tight mb-2";
        label.innerText = nim;

        const downloadBtn = document.createElement('a');
        downloadBtn.href = displayUrl;
        downloadBtn.target = "_blank";
        downloadBtn.className = "mt-auto w-full py-1.5 text-[10px] bg-white/5 hover:bg-white/10 rounded-lg text-center text-slate-400 transition-colors border border-white/5";
        downloadBtn.innerText = "Buka Foto ↗";
        downloadBtn.onclick = (e) => e.stopPropagation();

        imgContainer.appendChild(imgElem);
        imgContainer.appendChild(badge);
        card.appendChild(imgContainer);
        card.appendChild(label);
        card.appendChild(downloadBtn);
        gallery.insertBefore(card, gallery.firstChild);
        
        if (galleryControls.classList.contains('hidden')) {
            galleryControls.classList.remove('hidden');
        }

        currentNumber++;
        if (successCount >= maxScrapeLimit) {
            finishScraping("Batas Tercapai!");
        } else {
            setTimeout(() => loadNextImage(baseNim), 50);
        }
    };

    img.onerror = function () {
        if (!isRunning) return;
        errorCount++;
        totalErrorCount++;
        statError.innerText = totalErrorCount;

        if (errorCount >= maxErrors) {
            finishScraping("Proses Selesai!");
        } else {
            currentNumber++;
            loadNextImage(baseNim);
        }
    };
}

function finishScraping(msg) {
    isRunning = false;
    stopBtn.classList.add('hidden');
    startBtn.disabled = false;
    startBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    statusText.innerHTML = `<span class="text-blue-400 font-bold text-lg">${msg}</span><br>Ditemukan ${successCount} foto mahasiswa.`;
    btnText.innerText = "Mulai Baru";
    statsContainer.children[3].querySelector('.flex').innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>';
}

searchBtn.addEventListener('click', () => {
    const specificNim = document.getElementById('specific-nim').value.trim();
    if (!specificNim) return alert("NIM spesifik harus diisi!");
    statusText.innerHTML = `<span class="text-green-400 animate-pulse">Mencari data mahasiswa...</span>`;
    let url = `${baseUrl}${specificNim}.JPG`;
    let img = new Image();
    img.src = url;
    img.onload = async function () {
        statusText.innerHTML = `<span class="text-green-400 font-bold">Foto ditemukan: ${specificNim}</span>`;
        
        let displayUrl = url;
        try {
            displayUrl = await getMaskedImage(url);
        } catch(e) {}

        const card = document.createElement('div');
        card.className = "glass rounded-2xl overflow-hidden card-hover transition-all duration-300 p-2 group cursor-zoom-in";
        card.onclick = () => openLightbox(displayUrl, specificNim);
        const imgContainer = document.createElement('div');
        imgContainer.className = "relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-800 mb-3";
        const imgElem = document.createElement('img');
        imgElem.src = displayUrl;
        imgElem.className = "w-full h-full object-cover group-hover:scale-110 transition-transform duration-500";
        imgElem.alt = specificNim;
        const badge = document.createElement('div');
        badge.className = "absolute top-2 right-2 bg-green-600/80 backdrop-blur-md text-[10px] font-bold px-2 py-1 rounded-lg border border-white/10";
        badge.innerText = "Ditemukan";
        const label = document.createElement('div');
        label.className = "text-sm font-bold text-center text-slate-300 font-mono tracking-tight mb-2";
        label.innerText = specificNim;
        const downloadBtn = document.createElement('a');
        downloadBtn.href = url;
        downloadBtn.target = "_blank";
        downloadBtn.className = "mt-auto block w-full py-1.5 text-[10px] bg-white/5 hover:bg-white/10 rounded-lg text-center text-slate-400 transition-colors border border-white/5";
        downloadBtn.innerText = "Buka Foto ↗";
        downloadBtn.onclick = (e) => e.stopPropagation();
        imgContainer.appendChild(imgElem);
        imgContainer.appendChild(badge);
        card.appendChild(imgContainer);
        card.appendChild(label);
        card.appendChild(downloadBtn);
        gallery.insertBefore(card, gallery.firstChild);
        if (galleryControls.classList.contains('hidden')) galleryControls.classList.remove('hidden');
    };
    img.onerror = function () {
        statusText.innerHTML = `<span class="text-red-400 font-bold">Tidak ditemukan: ${specificNim}</span>`;
    };
});

gallerySearch.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const cards = gallery.querySelectorAll('.card-hover');
    cards.forEach(card => {
        const nimText = card.querySelector('div.font-mono').innerText.toLowerCase();
        card.classList.toggle('hidden', !nimText.includes(query));
    });
});

gallerySort.addEventListener('change', (e) => {
    const mode = e.target.value;
    const cards = Array.from(gallery.querySelectorAll('.card-hover'));
    cards.sort((a, b) => {
        const nimA = a.querySelector('div.font-mono').innerText;
        const nimB = b.querySelector('div.font-mono').innerText;
        if (mode === 'nim-asc') return nimA.localeCompare(nimB);
        if (mode === 'nim-desc') return nimB.localeCompare(nimA);
        return 0; 
    });
    if (mode === 'oldest') {
        const currentCards = Array.from(gallery.querySelectorAll('.card-hover'));
        currentCards.reverse().forEach(c => gallery.appendChild(c));
    } else {
        cards.forEach(c => gallery.appendChild(c));
    }
});
