(() => {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const timeInput = document.getElementById('booking-time');
  const hint = document.getElementById('time-hint');
  const message = document.getElementById('booking-message');
  const morning = document.getElementById('morning-slots');
  const afternoon = document.getElementById('afternoon-slots');
  const whatsapp = 'https://wa.me/5531984980880';
  const pad = n => String(n).padStart(2, '0');
  const makeTimes = (start, end) => {
    const result = [];
    for (let minutes = start; minutes <= end; minutes += 30) {
      result.push(`${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`);
    }
    return result;
  };

  function addSlots(container, times) {
    const fragment = document.createDocumentFragment();
    times.forEach(time => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'time-slot';
      button.textContent = time;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        timeInput.value = time;
        form.querySelectorAll('.time-slot').forEach(slot => {
          const selected = slot === button;
          slot.classList.toggle('selected', selected);
          slot.setAttribute('aria-pressed', String(selected));
        });
        hint.textContent = `Preferência: ${time}`;
      });
      fragment.appendChild(button);
    });
    container.appendChild(fragment);
  }

  addSlots(morning, makeTimes(8 * 60, 10 * 60));
  addSlots(afternoon, makeTimes(14 * 60, 18 * 60 + 30));

  form.addEventListener('submit', event => {
    event.preventDefault();
    message.className = 'form-message';
    const value = name => (form.elements[name]?.value || '').trim();
    const fail = text => {
      message.textContent = text;
      message.classList.add('error');
    };

    if (value('name').split(/\s+/).length < 2) return fail('Informe seu nome completo.');
    const digits = value('phone').replace(/\D/g, '').length;
    if (digits < 10 || digits > 13) return fail('Telefone inválido. Informe o DDD e o número.');
    if (!value('service')) return fail('Selecione o serviço desejado.');
    if (!value('period')) return fail('Escolha essa semana ou semana que vem.');
    if (!timeInput.value) return fail('Selecione um horário de preferência.');

    const lines = [
      'Olá, Bianca! Gostaria de consultar a disponibilidade para um atendimento.',
      `Nome: ${value('name')}`,
      `Telefone: ${value('phone')}`,
      `Serviço: ${value('service')}`,
      `Período desejado: ${value('period')}`,
      `Horário de preferência: ${timeInput.value}`
    ];
    if (value('notes')) lines.push(`Observação: ${value('notes')}`);
    const url = `${whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    message.textContent = 'Sua mensagem está pronta. Envie pelo WhatsApp para combinar o atendimento.';
    message.classList.add('success');
  });
})();
