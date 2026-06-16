const STORAGE_KEY = 'ml_fila';

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.tipo === 'iniciar_fila') {
    salvarFila(msg.links);
    processarProximo();
    sendResponse({ ok: true });
  }

  if (msg.tipo === 'link_compatibilidade') {
    abrirCompatibilidade(msg.url, sender.tab.id);
    sendResponse({ ok: true });
  }

  if (msg.tipo === 'compatibilidade_concluida') {
    chrome.tabs.remove(sender.tab.id);
    processarProximo();
    sendResponse({ ok: true });
  }

  return true;
});

async function salvarFila(links) {
  await chrome.storage.local.set({ [STORAGE_KEY]: links });
}

async function processarProximo() {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const fila = result[STORAGE_KEY] || [];

  if (!fila.length) {
    console.log('✅ ML: Fila concluída.');
    await chrome.storage.local.remove(STORAGE_KEY);
    return;
  }

  const proximo = fila[0];
  const restante = fila.slice(1);

  await chrome.storage.local.set({ [STORAGE_KEY]: restante });

  chrome.tabs.create({ url: proximo, active: false });
}

async function abrirCompatibilidade(url, tabIdAnterior) {
  chrome.tabs.remove(tabIdAnterior);
  chrome.tabs.create({ url, active: false });
  // Acorda o service worker e verifica se tem fila pendente
chrome.storage.onChanged.addListener(async (changes) => {
  if (changes.ml_iniciar?.newValue === true) {
    await chrome.storage.local.remove('ml_iniciar');
    processarProximo();
  }
});
}