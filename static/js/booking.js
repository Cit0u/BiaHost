(() => {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const dateInput = document.getElementById('booking-date');
  const daysContainer = document.getElementById('calendar-days');
  const monthLabel = document.getElementById('calendar-month');
  const selectedDateLabel = document.getElementById('selected-date');
  const prevButton = document.getElementById('calendar-prev');
  const nextButton = document.getElementById('calendar-next');
  const message = document.getElementById('booking-message');

  const whatsapp = 'https://wa.me/5531984980880';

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

  function renderCalendar() {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    monthLabel.textContent = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(visibleMonth);
    daysContainer.innerHTML = '';

    const offset = (new Date(year, month, 1).getDay() + 6) % 7; // semana começa na segunda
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
      const isPast = date < today; // só os dias que já passaram ficam bloqueados
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calendar-day';
      button.textContent = day;
      button.disabled = isPast;
      button.setAttribute('aria-label', date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
      if (isPast) button.classList.add('unavailable');
      if (key === dateKey(today)) button.classList.add('today');
      if (key === selectedDate) button.classList.add('selected');
      button.setAttribute('aria-pressed', String(key === selectedDate));
      button.addEventListener('click', () => chooseDate(key));
      daysContainer.appendChild(button);
    }

    prevButton.disabled = visibleMonth <= new Date(today.getFullYear(), today.getMonth(), 1);
  }

  function chooseDate(key) {
    selectedDate = key;
    dateInput.value = key;
    selectedDateLabel.textContent = `Data selecionada: ${parseKey(key).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}`;
    renderCalendar();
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
    const value = name => (form.elements[name]?.value || '').trim();
    const fail = text => {
      message.textContent = text;
      message.classList.add('error');
    };

    if (value('name').split(/\s+/).length < 2) return fail('Informe seu nome completo.');
    if (!value('service')) return fail('Selecione o serviço desejado.');
    if (!selectedDate) return fail('Escolha uma data no calendário.');
<<<<<<< HEAD
    if (!value('time')) return fail('Escolha se prefere atendimento de manhã ou à tarde.');
=======
    if (!value('time')) return fail('Escolha o horário de sua preferência.');
>>>>>>> f59068f (Minor fixed bugs)

    const lines = [
      'Olá, Bianca! Gostaria de consultar a disponibilidade para um atendimento.',
      `Nome: ${value('name')}`,
      `Serviço: ${value('service')}`,
      `Data desejada: ${parseKey(selectedDate).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}`,
<<<<<<< HEAD
      `Período/horário preferencial: ${value('time')}`
=======
      `Horário preferencial: ${value('time')}`
>>>>>>> f59068f (Minor fixed bugs)
    ];
    if (value('notes')) lines.push(`Observação: ${value('notes')}`);
    const url = `${whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    message.textContent = 'Sua mensagem está pronta. Envie pelo WhatsApp para combinar o atendimento.';
    message.classList.add('success');
  });

  renderCalendar();
})();
