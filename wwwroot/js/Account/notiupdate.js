async function refreshBadge() {
    try {
        const response = await fetch('/Notifications/UnreadCount');

        if (!response.ok) return;

        const data = await response.json();
        const count = data.count;
        const badge = document.getElementById('noti-badge');
        if (!badge) return;

        if (count > 0) {
            badge.textContent = count;
            badge.style.display = '';
        } else {
            badge.style.display = 'none';
        }

    } catch (err) {
        console.error('Failed to refresh badge:', err);
    }
}
setInterval(refreshBadge, 500); 
refreshBadge();