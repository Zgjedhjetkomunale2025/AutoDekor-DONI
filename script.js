// ========== SISTEMI I VIDEOS PËR FAQEN KRYESORE ==========

// Variablat globale
let allVideos = [];
let currentFilter = 'all';

// Funksioni për të ngarkuar videot
async function loadVideos() {
    try {
        // 1. Provoni të merrni nga Local Storage
        const savedVideos = localStorage.getItem('autodekor_videos');
        
        if (savedVideos) {
            const parsed = JSON.parse(savedVideos);
            allVideos = parsed.videos || [];
            console.log(`✅ U ngarkuan ${allVideos.length} video nga Local Storage`);
        } else {
            // 2. Nëse nuk ka në Local Storage, ngarko nga JSON fillestar
            console.log('🔄 Duke ngarkuar videot fillestare...');
            const response = await fetch('data/videos.json');
            
            if (!response.ok) {
                throw new Error(`Gabim HTTP: ${response.status}`);
            }
            
            const data = await response.json();
            allVideos = data.videos || [];
            
            // Ruaji në Local Storage për herën tjetër
            localStorage.setItem('autodekor_videos', JSON.stringify({ videos: allVideos }));
            console.log(`✅ U ngarkuan ${allVideos.length} video nga JSON fillestar`);
        }
        
        // Shfaq videot
        displayVideos(allVideos);
        setupFilters();
        
    } catch (error) {
        console.error('❌ Gabim në ngarkimin e videove:', error);
        
        // Mesazh për përdoruesin
        const container = document.getElementById('videoContainer');
        container.innerHTML = `
            <div class="error">
                <p>Nuk mund të ngarkohen videot. Ju lutemi provoni përsëri më vonë.</p>
                <p><small>Gabim teknik: ${error.message}</small></p>
                <button onclick="loadVideos()" style="margin-top:1rem;" class="btn-whatsapp">
                    🔄 Provoni Përsëri
                </button>
            </div>
        `;
    }
}

// Funksioni për të shfaqur videot
function displayVideos(videos) {
    const container = document.getElementById('videoContainer');
    
    if (!container) {
        console.error('❌ Kontejneri i videos nuk u gjet!');
        return;
    }
    
    if (videos.length === 0) {
        container.innerHTML = `
            <div class="no-videos">
                <p>Nuk ka video për të shfaqur.</p>
                <p><a href="admin/">Shtoni video të reja në panelin e adminit</a></p>
            </div>
        `;
        return;
    }
    
    // Krijo HTML për çdo video
    const videosHTML = videos.map(video => createVideoCard(video)).join('');
    container.innerHTML = videosHTML;
    
    // Aktivizo butonat e share
    setupShareButtons();
}

// Krijo një kartë video
function createVideoCard(video) {
    const isYouTube = video.type === 'youtube';
    const isDirect = video.type === 'direct';
    
    // Kontrollo nëse thumbnail ekziston
    const thumbnail = video.thumbnail || 'assets/logo.png';
    
    return `
        <div class="video-card" data-category="${video.category}" data-id="${video.id}">
            <div class="video-wrapper">
                <div class="video-container">
                    ${isYouTube ? 
                        `<iframe 
                            src="https://www.youtube.com/embed/${video.videoId}?rel=0&modestbranding=1" 
                            title="${video.title}"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowfullscreen
                            loading="lazy">
                        </iframe>` : 
                        ''
                    }
                    ${isDirect ? 
                        `<video controls poster="${thumbnail}" class="direct-video">
                            <source src="${video.videoUrl}" type="video/mp4">
                            Shfletuesi juaj nuk mbështet videot HTML5.
                        </video>
                        <div class="play-overlay">▶️</div>` : 
                        ''
                    }
                </div>
            </div>
            <div class="video-info">
                <h3>${video.title}</h3>
                <p class="video-desc">${video.description}</p>
                <div class="video-meta">
                    <span class="meta-item">🕒 ${video.duration}</span>
                    <span class="meta-item">📅 ${video.date}</span>
                    ${video.views ? `<span class="meta-item">👁️ ${video.views}</span>` : ''}
                    <span class="meta-item">🏷️ ${getCategoryName(video.category)}</span>
                </div>
                <div class="video-actions">
                    ${isYouTube ? 
                        `<a href="https://youtube.com/watch?v=${video.videoId}" target="_blank" class="action-btn yt-btn">
                            Shiko në YouTube
                        </a>` : 
                        `<a href="${video.videoUrl}" download class="action-btn download-btn">
                            📥 Shkarko Video
                        </a>`
                    }
                    <button class="action-btn share-btn" data-video-id="${video.id}">
                        🔗 Ndaj
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Funksioni për konfigurimin e filtrave
function setupFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Hiq aktivin nga të gjithë butonat
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Shto aktiv te butoni i klikuar
            this.classList.add('active');
            
            currentFilter = this.getAttribute('data-filter');
            filterVideos();
        });
    });
}

// Funksioni për filtrimin e videove
function filterVideos() {
    if (currentFilter === 'all') {
        displayVideos(allVideos);
    } else {
        const filteredVideos = allVideos.filter(video => video.category === currentFilter);
        displayVideos(filteredVideos);
    }
}

// Funksioni për butonat share
function setupShareButtons() {
    const shareButtons = document.querySelectorAll('.share-btn');
    
    shareButtons.forEach(button => {
        button.addEventListener('click', function() {
            const videoId = this.getAttribute('data-video-id');
            const video = allVideos.find(v => v.id == videoId);
            
            if (!video) return;
            
            let shareUrl, shareText;
            
            if (video.type === 'youtube') {
                shareUrl = `https://www.youtube.com/watch?v=${video.videoId}`;
                shareText = `Shiko këtë video të mrekullueshme: "${video.title}" nga AutoDekor DONI`;
            } else {
                shareUrl = window.location.href + '#videos';
                shareText = `Shiko këtë transformim të makinës: "${video.title}" nga AutoDekor DONI`;
            }
            
            // URL për shpërndarje në Facebook
            const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
            
            // Hap dritaren e re për shpërndarje
            window.open(facebookShareUrl, 'fb-share', 'width=600,height=400');
        });
    });
}

// Kthe emrin e kategorisë
function getCategoryName(category) {
    const categories = {
        'led': '💡 LED',
        'bodykit': '🚗 Bodykit',
        'folie': '🛡️ Folie',
        'detailing': '✨ Detailing',
        'tuning': '⚙️ Tuning'
    };
    return categories[category] || category;
}

// Funksioni për formën e WhatsApp
function setupWhatsAppForm() {
    const orderForm = document.getElementById('orderForm');
    
    if (!orderForm) return;
    
    orderForm.addEventListener('submit', function(event) {
        event.preventDefault();
        
        // Merr vlerat nga forma
        const name = document.getElementById('name').value;
        const phone = document.getElementById('phone').value;
        const message = document.getElementById('message').value;
        
        // Pastro numrin e telefonit
        const cleanPhone = phone.replace(/\s+/g, '').replace('+', '');
        
        // Krijo mesazhin e koduar
        const finalMessage = `*Porosi nga AutoDekor DONI*%0A%0A*👤 Emri:* ${name}%0A*📞 Telefoni:* ${phone}%0A%0A*📝 Porosia:*%0A${message}%0A%0A_*Kjo porosi u dërgua automatikisht nga faqja juaj e internetit._`;
        
        // Hap WhatsApp
        window.open(`https://wa.me/38348516403?text=${finalMessage}`, '_blank');
        
        // Trego mesazh konfirmimi
        alert('✅ Porosia u dërgua! Do të hapet WhatsApp për të përfunduar porosinë.');
    });
}

// Funksioni për të kontrolluar URL dhe aktivizuar seksionin
function setupSectionNavigation() {
    const hash = window.location.hash;
    if (hash) {
        const element = document.querySelector(hash);
        if (element) {
            setTimeout(() => {
                element.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        }
    }
}

// Kur faqja të ngarkohet
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Faqja e AutoDekor DONI po ngarkohet...');
    
    // Ngarko videot
    loadVideos();
    
    // Setup formën e WhatsApp
    setupWhatsAppForm();
    
    // Setup navigimin me seksione
    setupSectionNavigation();
    
    // Shto butonin e adminit në fund (nëse nuk ekziston)
    if (!document.querySelector('.admin-float-btn')) {
        const adminBtn = document.createElement('a');
        adminBtn.href = 'admin/';
        adminBtn.className = 'admin-float-btn';
        adminBtn.innerHTML = '🔧 Admin';
        adminBtn.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            background: var(--secondary);
            color: white;
            padding: 10px 15px;
            border-radius: 50px;
            text-decoration: none;
            font-weight: bold;
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
            z-index: 1000;
            transition: all 0.3s;
        `;
        document.body.appendChild(adminBtn);
    }
});

// Funksioni për të rifreskuar videot (mund të thirret nga admin panel)
window.refreshVideos = function() {
    console.log('🔄 Po rifreskohen videot...');
    loadVideos();
};