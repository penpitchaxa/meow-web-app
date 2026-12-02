const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const dropDefault = document.getElementById('dropDefault');
const dropPreview = document.getElementById('dropPreview');
const previewImg = document.getElementById('previewImg');
const removeImage = document.getElementById('removeImage');

function showPreview(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        previewImg.src = e.target.result;
        dropDefault.style.display = 'none';
        dropPreview.style.display = 'flex';
    };
    reader.readAsDataURL(file);
}

fileInput.addEventListener('change', () => showPreview(fileInput.files[0]));

dropZone.addEventListener('dragover', e => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));

dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) {
        fileInput.files = e.dataTransfer.files;
        showPreview(file);
    }
});

removeImage.addEventListener('click', () => {
    fileInput.value = '';
    previewImg.src = '';
    dropPreview.style.display = 'none';
    dropDefault.style.display = 'flex';
});