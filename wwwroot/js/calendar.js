function createDatePicker(options) {
    const input = document.getElementById(options.inputId);
    const hiddenInput = document.getElementById(options.hiddenId);
    const calendar = document.getElementById(options.calendarId);
    const icon = options.iconId ? document.getElementById(options.iconId) : input.parentElement.querySelector('.input-icon');

    if (icon) {
        icon.style.cursor = 'pointer';
        icon.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isOpen) { closeCalendar(); } else { openCalendar(); }
        });
    }
    // Parse min/max
    const minDate = options.minDate ? parseDate(options.minDate) : null;
    const maxDate = options.maxDate ? parseDate(options.maxDate) : null;

    let currentDate = new Date();
    let selectedDate = null;
    let mode = 'days';
    let yearRangeStart = Math.floor(currentDate.getFullYear() / 12) * 12;
    let isOpen = false;

    function parseDate(str) {
        if (!str) return null;
        if (str instanceof Date) return new Date(str.getFullYear(), str.getMonth(), str.getDate());
        const parts = str.includes('/') ? str.split('/').reverse() : str.split('-');
        return new Date(+parts[0], +parts[1] - 1, +parts[2]);
    }

    function formatDisplay(date) {
        const d = String(date.getDate()).padStart(2, '0');
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const y = date.getFullYear();
        return `${d}/${m}/${y}`;
    }

    function formatValue(date) {
        const d = String(date.getDate()).padStart(2, '0');
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const y = date.getFullYear();
        return `${y}-${m}-${d}`;
    }

    function isDisabled(date) {
        const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        if (minDate) {
            const min = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
            if (d < min) return true;
        }
        if (maxDate) {
            const max = new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate());
            if (d > max) return true;
        }
        return false;
    }

    function openCalendar() {
        isOpen = true;
        calendar.classList.add('open');
        mode = 'days';
        if (!selectedDate) {
            currentDate = new Date(); // always start at today
        } else {
            currentDate = new Date(selectedDate); // or selected date if already picked
        }
        render();
    }

    function closeCalendar() {
        isOpen = false;
        calendar.classList.remove('open');
    }

    // Read from hidden input on page load
    window.addEventListener('DOMContentLoaded', function () {
        if (hiddenInput && hiddenInput.value) {
            const parts = hiddenInput.value.split('-');
            if (parts.length === 3) {
                selectedDate = new Date(+parts[0], +parts[1] - 1, +parts[2]);
                currentDate = new Date(selectedDate);
                input.value = formatDisplay(selectedDate);
            }
        }
    });

    function render() {
        calendar.innerHTML = '';
        if (mode === 'days') renderDays();
        else if (mode === 'months') renderMonths();
        else if (mode === 'years') renderYears();
    }

    function renderDays() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const today = new Date();
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];

        const header = document.createElement('div');
        header.className = 'cal-header';
        header.innerHTML = `
            <button type="button" id="cal-prevMonth">&#8249;</button>
            <span id="cal-monthYearLabel">${monthNames[month]} ${year}</span>
            <button type="button" id="cal-nextMonth">&#8250;</button>
        `;
        calendar.appendChild(header);

        header.querySelector('#cal-prevMonth').addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); currentDate.setMonth(currentDate.getMonth() - 1); render(); });
        header.querySelector('#cal-nextMonth').addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); currentDate.setMonth(currentDate.getMonth() + 1); render(); });
        header.querySelector('#cal-monthYearLabel').addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); mode = 'years'; render(); });

        const dayLabels = document.createElement('div');
        dayLabels.className = 'cal-days-header';
        ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach(d => {
            const span = document.createElement('div');
            span.textContent = d;
            dayLabels.appendChild(span);
        });
        calendar.appendChild(dayLabels);

        const grid = document.createElement('div');
        grid.className = 'cal-days';

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrev = new Date(year, month, 0).getDate();

        for (let i = firstDay - 1; i >= 0; i--) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = daysInPrev - i;
            btn.className = 'other-month';
            btn.disabled = true;
            grid.appendChild(btn);
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = d;
            const thisDate = new Date(year, month, d);

            if (today.toDateString() === thisDate.toDateString()) btn.classList.add('today');
            if (selectedDate && selectedDate.toDateString() === thisDate.toDateString()) btn.classList.add('selected');

            if (isDisabled(thisDate)) {
                btn.disabled = true;
                btn.classList.add('disabled');
                btn.style.pointerEvents = 'none';
            } else {
                btn.addEventListener('mousedown', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    selectedDate = new Date(year, month, d);
                    input.value = formatDisplay(selectedDate);
                    hiddenInput.value = formatValue(selectedDate);
                    closeCalendar();
                });
            }

            grid.appendChild(btn);
        }

        const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
        for (let d = 1; d <= totalCells - firstDay - daysInMonth; d++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = d;
            btn.className = 'other-month';
            btn.disabled = true;
            grid.appendChild(btn);
        }

        calendar.appendChild(grid);
    }

    function renderMonths() {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const header = document.createElement('div');
        header.className = 'cal-header';
        header.innerHTML = `
            <button type="button" id="cal-prevYear">&#8249;</button>
            <span id="cal-yearLabel">${currentDate.getFullYear()}</span>
            <button type="button" id="cal-nextYear">&#8250;</button>
        `;
        calendar.appendChild(header);
        header.querySelector('#cal-prevYear').addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); currentDate.setFullYear(currentDate.getFullYear() - 1); render(); });
        header.querySelector('#cal-nextYear').addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); currentDate.setFullYear(currentDate.getFullYear() + 1); render(); });
        header.querySelector('#cal-yearLabel').addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); mode = 'years'; render(); });

        const grid = document.createElement('div');
        grid.className = 'cal-month-year-grid';
        monthNames.forEach((m, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = m;
            if (i === currentDate.getMonth()) btn.classList.add('selected');
            btn.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); currentDate.setMonth(i); mode = 'days'; render(); });
            grid.appendChild(btn);
        });
        calendar.appendChild(grid);
    }

    function renderYears() {
        const header = document.createElement('div');
        header.className = 'cal-year-nav';
        header.innerHTML = `
            <button type="button" id="cal-prevYears">&#8249;</button>
            <span>${yearRangeStart} – ${yearRangeStart + 11}</span>
            <button type="button" id="cal-nextYears">&#8250;</button>
        `;
        calendar.appendChild(header);
        header.querySelector('#cal-prevYears').addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); yearRangeStart -= 12; render(); });
        header.querySelector('#cal-nextYears').addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); yearRangeStart += 12; render(); });

        const grid = document.createElement('div');
        grid.className = 'cal-month-year-grid';
        for (let y = yearRangeStart; y < yearRangeStart + 12; y++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = y;
            if (y === currentDate.getFullYear()) btn.classList.add('selected');
            btn.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); currentDate.setFullYear(y); mode = 'months'; render(); });
            grid.appendChild(btn);
        }
        calendar.appendChild(grid);
    }

    const hiddenVal = hiddenInput.value;
    if (hiddenVal) {
        const parts = hiddenVal.split('/');
        if (parts.length === 3) {
            selectedDate = new Date(+parts[2], +parts[1] - 1, +parts[0]);
            currentDate = new Date(selectedDate);
            input.value = formatDisplay(selectedDate);
        }
    }

    input.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isOpen) { closeCalendar(); } else { openCalendar(); }
    });

    document.addEventListener('click', () => {
        if (isOpen) closeCalendar();
    });
}