const pages = document.querySelector('.pages');
const dots = document.querySelectorAll('.dots button');

// Highlight the dot of the page currently in view
pages.addEventListener('scroll', () => {
    const index = Math.round(pages.scrollLeft / pages.clientWidth);
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
}, { passive: true });

// Tapping a dot jumps to its page
dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
        pages.scrollTo({ left: i * pages.clientWidth, behavior: 'smooth' });
    });
});
