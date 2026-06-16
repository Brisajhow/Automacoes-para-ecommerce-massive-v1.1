async function executarArquivo(arquivo) {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: [arquivo]
  });
}

async function iniciarFila() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  const status = document.getElementById('status');

  if (!tab.url.includes('/anuncios')) {
    status.textContent = '⚠️ Acesse a listagem de anúncios primeiro.';
    return;
  }

  const resultado = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const links = [...document.querySelectorAll('[id^="MLB"] a')]
        .map(a => a.href)
        .filter(href =>
          href.includes('/anuncios/') ||
          href.includes('/syi/core/modify')
        )
        .filter((href, i, arr) => arr.indexOf(href) === i);
      return links;
    }
  });

  const links = resultado[0]?.result || [];

  if (!links.length) {
    status.textContent = '⚠️ Nenhum anúncio encontrado.';
    return;
  }

  status.textContent = `Iniciando fila: ${links.length} anúncios.`;

  await chrome.storage.local.set({ ml_fila: links });
  await chrome.runtime.sendMessage({ tipo: 'iniciar_fila', links }).catch(() => {});
  await chrome.storage.local.set({ ml_iniciar: true });
}

document
  .getElementById('rodarCompatibilidade')
  .addEventListener('click', () => executarArquivo('compatibilidade.js'));

document
  .getElementById('rodarPosicoes')
  .addEventListener('click', () => executarArquivo('posicoes.js'));

document
  .getElementById('iniciarFila')
  .addEventListener('click', iniciarFila);

  