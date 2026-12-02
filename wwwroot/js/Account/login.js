function togglePassword() {
    const input = document.getElementById('passwordInput');
    const icon = document.getElementById('eyeIcon');
    if (input.type === 'password') {
        input.type = 'text';
        icon.src = '/assets/icon/eye-open.svg';
    } else {
        input.type = 'password';
        icon.src = '/assets/icon/eye-close.svg';
    }
}