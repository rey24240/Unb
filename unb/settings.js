(() => {
  const saveDataBtn = document.getElementById('saveDataBtn');
  const loadDataBtn = document.getElementById('loadDataBtn');
  const loadDataInput = document.getElementById('loadDataInput');
  const proxySelect = document.getElementById('proxySelect');
  const searchEngineSelect = document.getElementById('searchEngineSelect');
  const searchEngines = ['google', 'bing', 'duckduckgo', 'brave'];

  function readSettings() {
    return {
      proxy: localStorage.getItem('ug_proxy') || 'utopia',
      searchEngine: localStorage.getItem('ug_search_engine') || 'google',
      customBackground: localStorage.getItem('ug_custom_background') || ''
    };
  }

  function applyImportedSettings(settings) {
    if (settings.proxy) {
      if (!['utopia', 'direct'].includes(settings.proxy)) throw new Error('Invalid proxy setting.');
      localStorage.setItem('ug_proxy', settings.proxy);
      if (proxySelect) proxySelect.value = settings.proxy;
    }
    if (settings.searchEngine) {
      if (!searchEngines.includes(settings.searchEngine)) throw new Error('Invalid search engine setting.');
      localStorage.setItem('ug_search_engine', settings.searchEngine);
      if (searchEngineSelect) searchEngineSelect.value = settings.searchEngine;
    }
    if (typeof settings.customBackground === 'string') {
      if (settings.customBackground) localStorage.setItem('ug_custom_background', settings.customBackground);
      else localStorage.removeItem('ug_custom_background');
      if (settings.customBackground) {
        document.documentElement.style.setProperty('--custom-bg-image', `url("${settings.customBackground}")`);
        document.body.classList.add('has-custom-background');
      } else {
        document.documentElement.style.removeProperty('--custom-bg-image');
        document.body.classList.remove('has-custom-background');
      }
    }
  }

  if (saveDataBtn) {
    saveDataBtn.addEventListener('click', () => {
      try {
        const data = {
          format: 'unblocked-games-save',
          version: 1,
          savedAt: new Date().toISOString(),
          favorites: [],
          settings: readSettings()
        };
        const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'unblocked-games-data.json';
        document.body.append(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (error) {
        console.error('Could not export settings:', error);
        alert('Could not export settings.');
      }
    });
  }

  if (loadDataBtn && loadDataInput) loadDataBtn.addEventListener('click', () => loadDataInput.click());
  if (loadDataInput) {
    loadDataInput.addEventListener('change', async () => {
      const file = loadDataInput.files?.[0];
      loadDataInput.value = '';
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!data || data.format !== 'unblocked-games-save' || data.version !== 1) {
          throw new Error('This is not a valid site save file.');
        }
        applyImportedSettings(data.settings || {});
        alert('Settings imported successfully.');
      } catch (error) {
        console.error('Could not import settings:', error);
        alert(error.message || 'Could not import settings.');
      }
    });
  }
})();
