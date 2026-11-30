(() => {
  const frame = document.querySelector('#tour');
  const config = window.EAGSkinConfig;
  const scenes = new Map(config.scenes.map(scene => [scene.id, scene]));
  let timer, instance;
  function connect() {
    const player = frame.contentWindow.tour?.player;
    const playlist = player?.getById('mainPlayList');
    const items = playlist?.get('items');
    if (!items?.length || playlist.get('selectedIndex') < 0) return;
    const ordered = items.map(item => scenes.get(item.get('media').get('id')));
    if (ordered.some(scene => !scene) || ordered.length !== scenes.size) return;
    clearInterval(timer);
    let previous = -1;
    const state = () => ({index: playlist.get('selectedIndex')});
    const engine = {
      getState: state,
      navigate(index) { playlist.set('selectedIndex', index); },
      subscribe(listener) {
        const interval = setInterval(() => {
          const current = state();
          if (current.index !== previous) { previous = current.index; listener(current); }
        }, 180);
        return () => clearInterval(interval);
      }
    };
    instance = window.EAGSkin.mount(engine, {...config, scenes: ordered},
      {baseUrl: new URL('eag-skin/', document.baseURI).href});
  }
  function start() {
    instance?.destroy(); clearInterval(timer);
    timer = setInterval(connect, 200);
  }
  frame.addEventListener('load', start);
  window.addEventListener('pagehide', () => {clearInterval(timer); instance?.destroy();});
  window.addEventListener('pageshow', event => {if (event.persisted) start();});
  start();
})();
