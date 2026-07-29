document.addEventListener('DOMContentLoaded', () => {
    console.log('Script loaded');

    // Update current year
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});
