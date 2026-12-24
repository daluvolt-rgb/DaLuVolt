# Smart Villa 190 — demo DA⚡LU VOLT (v0.4.4)

Pierwszy działający prototyp, a nie gotowa fotorealistyczna prezentacja ani projekt budowlany. Model 3D jest proceduralny (Three.js), z geometrią w kształcie L o powierzchni rzutu ok. 190 m². Docelowy model Blender/GLB może zastąpić geometrię w villa.js, zachowując identyfikatory urządzeń.

- index.html i style.css — samodzielna aplikacja, responsywny podział panel / model.
- state.js — niezależna logika pakietów, scen, blokad ogrodowych i symulowanych encji.
- app.js — interfejs, oryginalne osadzane karty Home Assistant (jeśli oficjalny moduł jest dostępny), awaryjny panel DaLuVolt, synchronizacja z symulacją.
- villa.js — kamera, światła, obiekty 3D, animacje i model działki. Przy niedostępnym WebGL renderer Canvas2D (software.js) wyświetla tę samą geometrię 3D w uproszczonej jakości; zdjęcie i panel pozostają awaryjną alternatywą.
- Three.js 0.160.1, ładowany przez jsDelivr; Home Assistant embed.js z oficjalnej publicznej prezentacji. Żadne rzeczywiste urządzenia ani prywatna instancja HA nie są podłączone. Interfejs HA pochodzi z otwartoźródłowego projektu (Apache-2.0), Three.js z projektu na licencji MIT. Nie przechowujemy kluczy ani danych klientów. Oficjalny moduł HA może zmieniać się niezależnie od naszej wersji — panel prosty pozostaje alternatywą.
- Po stronie klienta symulacja stanu jest wspólna dla panelu i modelu; przy zmianie pakietu funkcje wyższego wariantu są blokowane i wygaszane.

## Uzgodniona koncepcja i dalsze etapy

Dom parterowy, płaski dach, przeszklenia, ogród, basen 8 × 4 m, docelowo dozbrojony model architektury z realistycznymi teksturami. Wybór Essential, Comfort, Exclusive; osobne widoki domu, kuchni, salonu, sypialni, łazienki, garażu, ogrodu i energii. Pobudka: otwarcie rolet, cyrkulacja zależnie od pakietu, kamera sypialnia → kuchnia; Kino: TV, LED, rolety; Idę spać: widok posesji, oświetlenie ogrodu i alarm w Exclusive. Garden: robot koszący, 3 strefy podlewania, wzajemne wyłączenie podlewania i koszenia. Następne etapy: ulepszanie modelu GLB/Blender, fotorealizm, rozbudowa scen i optymalizacja na słabszych urządzeniach.

Na telefonie model i sceny są widoczne nad panelem; przewijana jest tylko lista urządzeń. Energia zachowuje widok całego domu; ogrzewanie w Comfort/Exclusive to symulowana encja climate.heating z nastawą 16–28°C co 0,5°C (karta HA lub panel prosty). Usunięto funkcję wykorzystania nadwyżek PV.

TV w salonie odtwarza istniejący film firmowy bez dźwięku tylko podczas oglądania salonu; ekran wykorzystuje teksturę wideo/Canvas2D. Klimatyzacja, CWU i ładowanie samochodu mają animowane strumienie oraz znaczniki 3D. Cały dom prezentuje tylko funkcje zewnętrzne, energia zachowuje ogrzewanie i ładowanie; ładowanie można też włączyć w garażu. Deszcz i ekspres usunięto.

## Kontrola jakości

Uruchom statyczny serwer HTTP z katalogu repozytorium i otwórz /demo/. Zweryfikuj wybór pakietów, wszystkie pokoje, jasność/pozycję rolet, sceny, blokady nawadniania, awaryjny panel, rozmiar mobilny i powrót na stronę. Nie testuj wysyłki formularza bez uzgodnienia.
