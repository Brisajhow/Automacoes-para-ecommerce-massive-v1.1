(async () => {
  const esperar = ms => new Promise(r => setTimeout(r, ms));

  // Verifica se a fila está ativa antes de fazer qualquer coisa
  const result = await chrome.storage.local.get('ml_fila');
  const fila = result['ml_fila'];

  if (!fila && fila !== null) return;
  if (Array.isArray(fila) === false) return;

  // Aguarda a página carregar completamente
  await esperar(2000);

  // Abre o accordion de Compatibilidades se estiver fechado
  const accordion = [...document.querySelectorAll('h3')]
    .find(h => h.innerText?.trim() === 'Compatibilidades');

  if (!accordion) {
    console.warn('⚠️ ML: Accordion Compatibilidades não encontrado.');
    return;
  }

  const botaoAccordion = accordion
    .closest('.accordion-container__header')
    ?.parentElement
    ?.querySelector('.accordion-container__toggle');

  if (botaoAccordion && botaoAccordion.getAttribute('aria-expanded') === 'false') {
    botaoAccordion.click();
    console.log('✅ ML: Accordion aberto.');
    await esperar(1500);
  }

  // Pega o link de "Adicionar veículos e posições"
  const linkCompatibilidade = [...document.querySelectorAll('a')]
    .find(a => a.innerText?.trim() === 'Adicionar veículos e posições');

  if (!linkCompatibilidade) {
    console.warn('⚠️ ML: Link de compatibilidade não encontrado.');
    return;
  }

  const url = linkCompatibilidade.href;
  console.log('✅ ML: Link encontrado:', url);

  // Manda pro background abrir a tela de compatibilidade
  chrome.runtime.sendMessage({ tipo: 'link_compatibilidade', url });
})();
