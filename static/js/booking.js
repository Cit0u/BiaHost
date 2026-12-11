(() => {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const dateInput = document.getElementById('booking-date');
  const timeInput = document.getElementById('booking-time');
  const daysContainer = document.getElementById('calendar-days');
  const monthLabel = document.getElementById('calendar-month');
  const selectedDateLabel = document.getElementById('selected-date');
  const slotsContainer = document.getElementById('time-slots');
  const timeHint = document.getElementById('time-hint');
  const message = document.getElementById('booking-message');
  const submitButton = document.getElementById('booking-submit');
  const prevButton = document.getElementById('calendar-prev');
  const nextButton = document.getElementById('calendar-next');

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedDate = '';

  const pad = value => String(value).padStart(2, '0');
  const dateKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const parseKey = key => {
    const [year, month, day] = key.split('-').map(Number);
    return new Date(year, month - 1, day);
  };
  const sameMonth = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

  function renderCalendar() {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    monthLabel.textContent = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(visibleMonth);
    daysContainer.innerHTML = '';

    const firstDay = new Date(year, month, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < offset; i++) {
      const blank = document.createElement('span');
      blank.className = 'calendar-empty';
      blank.setAttribute('aria-hidden', 'true');
      daysContainer.appendChild(blank);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const key = dateKey(date);
      const isPast = date < today;
      const isSunday = date.getDay() === 0;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calendar-day';
      button.textContent = day;
      button.disabled = isPast || isSunday;
      button.setAttribute('aria-label', date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
      if (isSunday || isPast) button.classList.add('unavailable');
      if (key === selectedDate) {
        button.classList.add('selected');
        button.setAttribute('aria-pressed', 'true');
      } else {
        button.setAttribute('aria-pressed', 'false');
      }
      if (key === dateKey(today)) button.classList.add('today');
      button.addEventListener('click', () => chooseDate(key));
      daysContainer.appendChild(button);
    }

    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    prevButton.disabled = visibleMonth <= currentMonth;
    nextButton.disabled = false;
  }

  function clearSlots(text) {
    timeInput.value = '';
    slotsContainer.innerHTML = '';
    const placeholder = document.createElement('p');
    placeholder.className = 'slots-placeholder';
    placeholder.textContent = text;
    slotsContainer.appendChild(placeholder);
  }

  function chooseDate(key) {
    selectedDate = key;
    dateInput.value = key;
    timeInput.value = '';
    const date = parseKey(key);
    selectedDateLabel.textContent = `Data selecionada: ${date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}`;
    timeHint.textContent = 'Consultando disponibilidade...';
    clearSlots('Buscando horários livres para esta data...');
    renderCalendar();
    loadSlots(key);
  }

  function loadSlots(key) {
    const now = new Date();
    const horarios = [];
    for (let h = 9; h <= 17; h++) {
      const slot = parseKey(key);
      slot.setHours(h);
      if (slot > now) horarios.push(`${pad(h)}:00`);
    }
    slotsContainer.innerHTML = '';
    if (!horarios.length) {
      clearSlots('Não há horários disponíveis nesta data. Escolha outro dia no calendário.');
      timeHint.textContent = 'Sem horários disponíveis';
      return;
    }
    horarios.forEach(slot => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'time-slot';
      button.textContent = slot;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        timeInput.value = slot;
        slotsContainer.querySelectorAll('.time-slot').forEach(item => {
          item.classList.toggle('selected', item === button);
          item.setAttribute('aria-pressed', String(item === button));
        });
        timeHint.textContent = `Horário escolhido: ${slot}`;
      });
      slotsContainer.appendChild(button);
    });
    timeHint.textContent = `${horarios.length} horário(s) disponível(is)`;
  }

  prevButton.addEventListener('click', () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
    renderCalendar();
  });
  nextButton.addEventListener('click', () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
    renderCalendar();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    message.className = 'form-message';
    const field = name => (form.elements[name]?.value || '').trim();
    const fail = text => {
      message.textContent = text;
      message.classList.add('error');
    };
    if (field('name').split(/\s+/).length < 2) return fail('Informe seu nome completo.');
    const digits = field('phone').replace(/\D/g, '').length;
    if (digits < 10 || digits > 13) return fail('Telefone inválido. Informe o DDD e o número.');
    if (!dateInput.value || !timeInput.value) return fail('Selecione uma data e um horário antes de continuar.');

    const lines = ['Olá, Bianca! Gostaria de agendar um horário.',
      `Nome: ${field('name')}`, `Telefone: ${field('phone')}`, `Serviço: ${field('service')}`,
      `Data: ${parseKey(selectedDate).toLocaleDateString('pt-BR')}`, `Horário: ${timeInput.value}`];
    if (field('notes')) lines.push(`Observação: ${field('notes')}`);
    window.open(`${submitButton.dataset.base}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
    message.textContent = 'Agora é só enviar a mensagem no WhatsApp.';
    message.classList.add('success');
  });

  renderCalendar();
})();