(() => {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const message = document.getElementById('booking-message');
  const whatsapp = 'https://wa.me/5531984980880';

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
    if (!value('time')) return fail('Escolha se prefere atendimento de manhã ou à tarde.') ;

    const lines = [
      'Olá, Bianca! Gostaria de consultar a disponibilidade para um atendimento.',
      `Nome: ${value('name')}`,
      `Telefone: ${value('phone')}`,
      `Serviço: ${value('service')}`,
      `Período desejado: ${value('period')}`,
      `Período/horário preferencial: ${value('time')}`
    ];
    if (value('notes')) lines.push(`Observação: ${value('notes')}`);
    const url = `${whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    message.textContent = 'Sua mensagem está pronta. Envie pelo WhatsApp para combinar o atendimento.';
    message.classList.add('success');
  });
})();
