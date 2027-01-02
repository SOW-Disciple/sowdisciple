// Static app assets only; never cache an RPC, a login response or a journal.
const scope = new URL(self.registration.scope);
const prefix = 'sow-static:' + scope.pathname + ':';
const name = prefix + '1.0.6+7';
const paths = [
  'index.html', 'flutter_bootstrap.js', 'main.dart.js', 'version.json',
  'manifest.json', 'favicon.png', 'icons/Icon-192.png', 'icons/Icon-512.png',
  'assets/AssetManifest.bin', 'assets/AssetManifest.bin.json',
  'assets/shaders/ink_sparkle.frag','assets/shaders/stretch_effect.frag',
  'assets/packages/material_ui/shaders/ink_sparkle.frag',
  'assets/FontManifest.json', 'assets/fonts/MaterialIcons-Regular.otf',
  'assets/assets/branding/sowGradient.webp','assets/assets/branding/sunrise.png',
  'assets/assets/fonts/Roboto-Regular.ttf','assets/assets/fonts/Roboto-Medium.ttf',
  'assets/assets/fonts/Roboto-Bold.ttf','assets/assets/fonts/Roboto-LICENSE.txt',
  'assets/assets/fonts/Tinos-Regular.ttf','assets/assets/fonts/Tinos-Bold.ttf',
  'assets/assets/fonts/Tinos-Italic.ttf','assets/assets/fonts/Tinos-BoldItalic.ttf',
  'canvaskit/canvaskit.js', 'canvaskit/canvaskit.wasm',
  'canvaskit/chromium/canvaskit.js', 'canvaskit/chromium/canvaskit.wasm',
  ...["complete.json","KJV-1CH.json","KJV-1CO.json","KJV-1JN.json","KJV-1KI.json","KJV-1PE.json","KJV-1SA.json","KJV-1TH.json","KJV-1TI.json","KJV-2CH.json","KJV-2CO.json","KJV-2JN.json","KJV-2KI.json","KJV-2PE.json","KJV-2SA.json","KJV-2TH.json","KJV-2TI.json","KJV-3JN.json","KJV-ACT.json","KJV-AMO.json","KJV-COL.json","KJV-DAN.json","KJV-DEU.json","KJV-ECC.json","KJV-EPH.json","KJV-EST.json","KJV-EXO.json","KJV-EZK.json","KJV-EZR.json","KJV-GAL.json","KJV-GEN.json","KJV-HAB.json","KJV-HAG.json","KJV-HEB.json","KJV-HOS.json","KJV-ISA.json","KJV-JAS.json","KJV-JDG.json","KJV-JER.json","KJV-JHN.json","KJV-JOB.json","KJV-JOL.json","KJV-JON.json","KJV-JOS.json","KJV-JUD.json","KJV-LAM.json","KJV-LEV.json","KJV-LUK.json","KJV-MAL.json","KJV-MAT.json","KJV-MIC.json","KJV-MRK.json","KJV-NAM.json","KJV-NEH.json","KJV-NUM.json","KJV-OBA.json","KJV-PHM.json","KJV-PHP.json","KJV-PRO.json","KJV-PSA.json","KJV-REV.json","KJV-ROM.json","KJV-RUT.json","KJV-SNG.json","KJV-TIT.json","KJV-ZEC.json","KJV-ZEP.json","WEB-1CH.json","WEB-1CO.json","WEB-1JN.json","WEB-1KI.json","WEB-1PE.json","WEB-1SA.json","WEB-1TH.json","WEB-1TI.json","WEB-2CH.json","WEB-2CO.json","WEB-2JN.json","WEB-2KI.json","WEB-2PE.json","WEB-2SA.json","WEB-2TH.json","WEB-2TI.json","WEB-3JN.json","WEB-ACT.json","WEB-AMO.json","WEB-COL.json","WEB-DAN.json","WEB-DEU.json","WEB-ECC.json","WEB-EPH.json","WEB-EST.json","WEB-EXO.json","WEB-EZK.json","WEB-EZR.json","WEB-GAL.json","WEB-GEN.json","WEB-HAB.json","WEB-HAG.json","WEB-HEB.json","WEB-HOS.json","WEB-ISA.json","WEB-JAS.json","WEB-JDG.json","WEB-JER.json","WEB-JHN.json","WEB-JOB.json","WEB-JOL.json","WEB-JON.json","WEB-JOS.json","WEB-JUD.json","WEB-LAM.json","WEB-LEV.json","WEB-LUK.json","WEB-MAL.json","WEB-MAT.json","WEB-MIC.json","WEB-MRK.json","WEB-NAM.json","WEB-NEH.json","WEB-NUM.json","WEB-OBA.json","WEB-PHM.json","WEB-PHP.json","WEB-PRO.json","WEB-PSA.json","WEB-REV.json","WEB-ROM.json","WEB-RUT.json","WEB-SNG.json","WEB-TIT.json","WEB-ZEC.json","WEB-ZEP.json"].map(b => 'assets/assets/bible/' + b)
];
const url = p => new URL(p,scope).href;
const files = new Set(paths.map(url));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(name);
    for (let offset=0; offset<paths.length; offset+=5) {
      await Promise.all(paths.slice(offset,offset+5).map(async path => {
        const req = new Request(url(path), {cache:'reload',credentials:'omit'});
        const response = await fetch(req);
        if (!response.ok || response.redirected ||
            (path !== 'index.html' && /text\/html/i.test(response.headers.get('content-type')||''))) {
          throw new Error('Missing app asset: ' + path);
        }
        await cache.put(url(path),response);
      }));
    }
    // Do not take over an older running build mid-read.
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== name) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Authorization')) return;
  const target = new URL(request.url);
  if (target.origin !== scope.origin || !target.pathname.startsWith(scope.pathname)) return;
  const asset = target.origin+target.pathname;
  const home = request.mode === 'navigate' &&
      (target.pathname === scope.pathname || asset === url('index.html'));
  if (!home && !files.has(asset)) return;
  event.respondWith((async () => {
    const cached = await (await caches.open(name)).match(home ? url('index.html') : asset);
    return cached || fetch(request);
  })());
});

