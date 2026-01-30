// Funksioni për të ngarkuar videot
function loadVideos() {
    const videos = JSON.parse(localStorage.getItem('autodekor_videos') || '{"videos":[]}');
    displayVideos(videos.videos);
}

// Funksioni për të shfaqur videot
function displayVideos(videos) {
    const container = document.getElementById('videosList');
    if (videos.length === 0) {
        container.innerHTML = '<p>Nuk ka video të ruajtura.</p>';
        return;
    }
    
    const html = videos.map(video => `
        <div class="video-item-admin">
            <h4>${video.title}</h4>
            <p><small>${video.category} • ${video.date}</small></p>
            <button onclick="deleteVideo('${video.id}')">Fshi</button>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Funksioni për të shtuar video të re
document.getElementById('videoForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const videoData = {
        id: 'video_' + Date.now(),
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        category: document.getElementById('category').value,
        type: document.getElementById('type').value,
        duration: document.getElementById('duration').value,
        date: document.getElementById('date').value,
        thumbnail: 'assets/logo.png'
    };
    
    // Shto ID ose URL sipas llojit
    if (videoData.type === 'youtube') {
        videoData.videoId = document.getElementById('videoId').value;
    } else {
        videoData.videoUrl = document.getElementById('videoUrl').value;
    }
    
    // Merr videot ekzistuese
    const saved = JSON.parse(localStorage.getItem('autodekor_videos') || '{"videos":[]}');
    saved.videos.push(videoData);
    
    // Ruaj në Local Storage
    localStorage.setItem('autodekor_videos', JSON.stringify(saved));
    
    // Rifresko listën
    loadVideos();
    
    // Fshi formën
    this.reset();
    
    alert('✅ Videoja u shtua me sukses!');
});

// Funksioni për të fshirë video
function deleteVideo(videoId) {
    if (!confirm('Jeni i sigurt?')) return;
    
    const saved = JSON.parse(localStorage.getItem('autodekor_videos') || '{"videos":[]}');
    saved.videos = saved.videos.filter(v => v.id !== videoId);
    
    localStorage.setItem('autodekor_videos', JSON.stringify(saved));
    loadVideos();
}

// Ngarko videot kur faqja hapet
document.addEventListener('DOMContentLoaded', loadVideos);