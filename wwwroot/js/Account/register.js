function togglePassword(inputId, iconId) {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(iconId);
    if (input.type === 'password') {
        input.type = 'text';
        icon.src = '/assets/icon/eye-open.svg';
    } else {
        input.type = 'password';
        icon.src = '/assets/icon/eye-close.svg';
    }
}

// Interest tag toggle
document.querySelectorAll('.interest-tag').forEach(tag => {
    tag.addEventListener('click', () => {
        const checkbox = tag.querySelector('input[type="checkbox"]');
        checkbox.checked = !checkbox.checked;
        tag.classList.toggle('selected', checkbox.checked);
    });
});
