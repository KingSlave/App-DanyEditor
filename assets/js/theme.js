{
  // El tema inicial lo pone el script en línea de index.html; aquí se atienden los cambios.
  const KEY = 'dany-editor:tema';
  const root = document.documentElement;
  const toggle = document.querySelector('[data-theme-switch]');
  const system = matchMedia('(prefers-color-scheme: dark)');

  function chosen() {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  }

  function apply(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    toggle.setAttribute('aria-checked', String(dark));
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--sky').trim();
  }

  toggle.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    try {
      localStorage.setItem(KEY, dark ? 'dark' : 'light');
    } catch {
      // Sin almacenamiento, el cambio dura hasta cerrar la página.
    }
    apply(dark);
  });

  // Mientras no elija, la página acompaña al sistema.
  system.addEventListener('change', () => {
    if (!chosen()) apply(system.matches);
  });

  apply(root.dataset.theme === 'dark');
}
