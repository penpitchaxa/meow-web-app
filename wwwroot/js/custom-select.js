document.querySelectorAll('.custom-select').forEach(select => {
    const trigger = select.querySelector('.custom-select__trigger');
    const options = select.querySelectorAll('.custom-select__option:not(.placeholder)');
    const label = select.querySelector('span');
    const hidden = select.previousElementSibling; // the hidden input

    const hiddenVal = hidden.value;
    if (hiddenVal) {
        label.textContent = hiddenVal;
        trigger.classList.add('has-value');
    }

    trigger.addEventListener('click', () => {
        select.classList.toggle('open');
    });

    options.forEach(option => {
        option.addEventListener('click', () => {
            // update label
            label.textContent = option.textContent;
            trigger.classList.add('has-value');

            // update hidden input
            hidden.value = option.dataset.value;

            // mark selected
            select.querySelectorAll('.custom-select__option').forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');

            select.classList.remove('open');
        });
    });

    // close on outside click
    document.addEventListener('click', (e) => {
        if (!select.contains(e.target)) select.classList.remove('open');
    });
});