async function refreshBadge() {
    try {
        const response = await fetch('/Notifications/UnreadCount');
        if (!response.ok) return;

        const { count } = await response.json();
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
async function readall(event) {
    try {
        const response = await fetch(`/Notifications/ReadAll`, { method: 'POST' });
        if (!response.ok) throw new Error('Failed to mark all as read');

        document.querySelectorAll('.card-post.unread').forEach(card => {
            card.classList.remove('unread');
            card.classList.add('read');
        });
        refreshBadge()

    } catch (err) {
        console.error('ReadAll failed:', err);
    }
}

async function goread(event, noticard, url) {
    event.preventDefault();

    try {
        const response = await fetch(`/Notifications/Read?id=${noticard}`, { method: 'POST' });
        if (!response.ok) throw new Error('Failed to mark as read');

        const card = document.getElementById('noti-' + noticard);
        if (card) {
            card.classList.remove('unread');
            card.classList.add('read');
        }

        refreshBadge()
    } catch (err) {
        console.error('Read failed:', err);
    } finally {
        window.location.href = url; 
    }
}