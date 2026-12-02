const filterScroll = document.getElementById('filterScroll');
const leftBtn = document.getElementById('filterLeft');
const rightBtn = document.getElementById('filterRight');

function updateArrows() {
    leftBtn.style.opacity = filterScroll.scrollLeft <= 0 ? '0.3' : '1';
    leftBtn.style.pointerEvents = filterScroll.scrollLeft <= 0 ? 'none' : 'auto';

    const atEnd = filterScroll.scrollLeft + filterScroll.clientWidth >= filterScroll.scrollWidth - 1;
    rightBtn.style.opacity = atEnd ? '0.3' : '1';
    rightBtn.style.pointerEvents = atEnd ? 'none' : 'auto';
}

leftBtn.addEventListener('click', () => {
    filterScroll.scrollBy({ left: -200, behavior: 'smooth' });
    setTimeout(updateArrows, 300);
});

rightBtn.addEventListener('click', () => {
    filterScroll.scrollBy({ left: 200, behavior: 'smooth' });
    setTimeout(updateArrows, 300);
});

filterScroll.addEventListener('scroll', updateArrows);
window.addEventListener('resize', updateArrows);

// Init
updateArrows();