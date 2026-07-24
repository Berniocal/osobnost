LOSOVÁNÍ OSOBNOSTÍ – PWA
==========================

Obsah:
- index.html – samotná aplikace
- manifest.webmanifest – nastavení instalovatelné PWA
- service-worker.js – offline cache
- icons/ – ikony aplikace včetně maskable variant

Nasazení:
Nahraj celý obsah této složky na HTTPS webhosting (například GitHub Pages).
PWA a service worker nefungují při běžném otevření index.html přímo ze souboru.
Pro místní test lze spustit například: python -m http.server 8000

Offline:
Hlavní aplikace, seznamy, losování, vlastní osobnosti uložené v zařízení a historie
fungují offline. Načtení nových údajů a obrázků z Wikipedie vyžaduje internet, pokud
nebyly již dříve uloženy do cache.
