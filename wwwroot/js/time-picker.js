// ── Time Scroll Picker Component ──────────────────────────

(function () {
    function pad2(n) { return String(n).padStart(2, '0'); }

    function updateHiddenTime(state) {
        let h24 = state.hour % 12;
        if (state.ampm === 'PM') h24 += 12;
        document.getElementById(state.hiddenId).value = `${pad2(h24)}:${pad2(state.min)}:00`;
        document.getElementById(state.triggerId).textContent = `${pad2(state.hour)}:${pad2(state.min)} ${state.ampm}`;
    }

    function buildScrollCol(items, selectedVal, onSelect) {
        const scroll = document.createElement('div');
        scroll.className = 'picker-scroll';

        items.forEach(val => {
            const item = document.createElement('div');
            item.className = 'picker-item' + (val === selectedVal ? ' selected' : '');
            item.textContent = typeof val === 'number' ? pad2(val) : val;
            item.addEventListener('click', () => {
                scroll.querySelectorAll('.picker-item').forEach(i => i.classList.remove('selected'));
                item.classList.add('selected');
                item.scrollIntoView({ block: 'center', behavior: 'smooth' });
                onSelect(val);
            });
            scroll.appendChild(item);
        });

        return scroll;
    }

    function buildTimePicker(config) {
        // Parse initHour and initMin as integers (Razor may pass strings like "08")
        const parsedHour = parseInt(config.initHour) || 8;
        const parsedMin  = config.initMin != null ? parseInt(config.initMin) : 0;
        // Strip quotes if Razor passes 'AM' or 'PM' as a string with extra whitespace
        const parsedAmpm = (config.initAmpm || 'AM').toString().trim().toUpperCase();

        const state = {
            hour     : parsedHour,
            min      : parsedMin,
            ampm     : parsedAmpm,
            hiddenId : config.hiddenId,
            triggerId: config.triggerId
        };

        const hours = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const mins  = Array.from({ length: 60 }, (_, i) => i);

        // Hour column
        const hourScroll = buildScrollCol(hours, state.hour, val => {
            state.hour = val;
            updateHiddenTime(state);
        });
        document.getElementById(config.colHourId).appendChild(hourScroll);

        // Minute column
        const minScroll = buildScrollCol(mins, state.min, val => {
            state.min = val;
            updateHiddenTime(state);
        });
        document.getElementById(config.colMinId).appendChild(minScroll);

        // AM/PM column
        const ampmScroll = buildScrollCol(['AM', 'PM'], state.ampm, val => {
            state.ampm = val;
            updateHiddenTime(state);
        });
        document.getElementById(config.colAmpmId).appendChild(ampmScroll);

        // Scroll to initial positions after render
        setTimeout(() => {
            // hours array is [1..12], so index = hour - 1
            hourScroll.scrollTop = (state.hour - 1) * 44;
            minScroll.scrollTop  = state.min * 44;
            ampmScroll.scrollTop = (state.ampm === 'PM' ? 1 : 0) * 44;
        }, 20);

        // Set initial hidden value
        updateHiddenTime(state);
    }

    function toggleTimePicker(pickerId) {
        const popup = document.getElementById(pickerId);
        const isOpen = popup.classList.contains('open');
        document.querySelectorAll('.picker-popup').forEach(p => p.classList.remove('open'));
        if (!isOpen) popup.classList.add('open');
    }

    // Close on outside click
    document.addEventListener('click', e => {
        if (!e.target.closest('.picker-container')) {
            document.querySelectorAll('.picker-popup').forEach(p => p.classList.remove('open'));
        }
    });

    // Expose globally
    window.buildTimePicker  = buildTimePicker;
    window.toggleTimePicker = toggleTimePicker;

})();