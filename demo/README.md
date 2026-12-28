# Smart Villa 190 — demo DA⚡LU VOLT (v0.4.22)

Pierwszy działający prototyp, a nie gotowa fotorealistyczna prezentacja ani projekt budowlany. Model 3D jest proceduralny (Three.js), z geometrią w kształcie L o powierzchni rzutu ok. 190 m². Docelowy model Blender/GLB może zastąpić geometrię w villa.js, zachowując identyfikatory urządzeń.

- index.html i style.css — samodzielna aplikacja, responsywny podział panel / model.
- state.js — niezależna logika pakietów, scen, blokad ogrodowych i symulowanych encji.
- app.js — interfejs, jedyny panel DaLuVolt i synchronizacja z symulacją.
- villa.js — kamera, światła, obiekty 3D, animacje i model działki. Przy niedostępnym WebGL renderer Canvas2D (software.js) wyświetla tę samą geometrię 3D w uproszczonej jakości; zdjęcie i panel pozostają awaryjną alternatywą.
- Three.js 0.160.1, ładowany przez jsDelivr (licencja MIT). Panel nie pobiera kart Home Assistant; wszystkie encje są symulowane, bez połączenia z fizycznymi urządzeniami. Nie przechowujemy kluczy ani danych klientów.
- Po stronie klienta symulacja stanu jest wspólna dla panelu i modelu; przy zmianie pakietu funkcje wyższego wariantu są blokowane i wygaszane.

## Uzgodniona koncepcja i dalsze etapy

Dom parterowy, płaski dach, przeszklenia, ogród, basen 8 × 4 m, docelowo dozbrojony model architektury z realistycznymi teksturami. Wybór Essential, Comfort, Exclusive; osobne widoki domu, kuchni, salonu, sypialni, łazienki, garażu, ogrodu i energii. Trzy sceny: Kino (salon, TV, LED 40%, rolety zamknięte), Idę spać (noc, zamknięte rolety i brama, światła wewnątrz wyłączone, ogród włączony zgodnie z pakietem), Wychodzę (zachowana pora dnia, dom wyłączony, nastawa ogrzewania 18°C). Garden: robot koszący, 3 strefy podlewania, wzajemne wyłączenie podlewania i koszenia. Następne etapy: ulepszanie modelu GLB/Blender, fotorealizm, rozbudowa scen i optymalizacja na słabszych urządzeniach.

Na telefonie model i sceny są widoczne nad panelem; przewijana jest tylko lista urządzeń. Energia zachowuje widok całego domu; ogrzewanie podłogowe w Comfort/Exclusive to symulowana encja climate.heating z nastawą 16–28°C co 0,5°C (kompaktowy poziomy termostat z przyciskami ± oraz stanem pracy). Usunięto funkcję wykorzystania nadwyżek PV.

TV w salonie odtwarza istniejący film firmowy bez dźwięku tylko podczas oglądania salonu; ekran wykorzystuje teksturę wideo/Canvas2D. Klimatyzacja salonu, kuchni i sypialni (Comfort/Exclusive) ma niezależne włączanie standardowym przełącznikiem panelu, falujące strumienie powietrza oraz okrągłe termostaty z nastawą 16–30°C co 0,5°C, przyciskami ± i przykładową temperaturą pomieszczenia. Wartości temperatur i mocy są symulowane; obciążenia klimatyzatorów sumują się. Sceny Idę spać i Wychodzę wyłączają wszystkie jednostki; CWU i ładowanie mają animowane strumienie i znaczniki. Samochód to własny stylizowany elektryczny GT, nie licencjonowany model konkretnej marki. Pasek energii pokazuje PV, zużycie i sieć; w widoku Energia także animowane trasy 3D oraz rozbicie obciążeń. Moce są ilustracyjne, nie pochodzą z liczników. Cały dom prezentuje tylko funkcje zewnętrzne, energia zachowuje ogrzewanie i ładowanie; ładowanie można też włączyć w garażu. Deszcz i ekspres usunięto.

Sceny to animowane sekwencje zbliżeń: przed każdą zmianą kamera ustawia kadr, potem animuje urządzenie, synchronizuje panel i przechodzi dalej. Zbliżenia TV, klimatyzacji, rolet i bramy mają własne kadry. Wyświetlany jest aktualny etap, a przycisk stop lub ponowne kliknięcie aktywnej sceny przerywa pokaz (pozostawia już wykonane zmiany). Urządzenia niedostępne w pakiecie oraz już ustawione prawidłowo są pomijane. Preferencja ograniczonej animacji skraca etapy. Kino kończy w salonie, pozostałe sceny na posesji.

Robot koszący ma własny proceduralny model inspirowany stylistyką Navimow H, bez firmowych logotypów i zewnętrznych modeli. W Exclusive kliknięcie robota na modelu (Cały dom lub Ogród) albo przycisku Robot 3D w Ogrodzie włącza widok z drona. Kamera płynnie leci nad i za robotem, podąża za nim również podczas nawrotów i pokazuje skoszony pas na pierwszym planie. W pobliżu koron drzew kamera płynnie podnosi się i skraca odległość za robotem, aby ograniczyć zasłanianie kadru. Powrót do zwykłego kadru następuje po ponownym wybraniu Ogrodu lub Całego domu.

Nawigacja modelu: jeden palec obraca kamerę, dwa palce przesuwają kadr lub zmieniają zbliżenie (w kierunku punktu między palcami). Na komputerze lewy przycisk obraca, prawy/środkowy lub Shift z przeciąganiem przesuwa, rolka przybliża i oddala. Klawiatura: strzałki przesuwają, Shift ze strzałkami obraca, + i − zmieniają zoom. Gesty przejmują kamerę i przerywają automatyczne ujęcie lub śledzenie kosiarki. Przyciski pomieszczeń i Cały dom przywracają stałe kadry. Panel urządzeń nadal można przewijać.

Koszenie (v0.4.11): robot przejeżdża równoległymi rzędami; trawnik zmienia odcień stopniowo tylko za poruszającą się kosiarką. Kierunek kolejnych przejazdów daje delikatne naprzemienne pasy. Dojazd, przerwa, podlewanie i powrót do stacji nie powiększają skoszonej powierzchni. Ślady pozostają do resetu demo; po wznowieniu robot wraca do miejsca przerwania. Efekt jest wizualny, bez symulacji pojedynczych źdźbeł, wspólny dla obu rendererów. Logika: mowing.js.

## Kontrola jakości

Uruchom statyczny serwer HTTP z katalogu repozytorium i otwórz /demo/. Zweryfikuj wybór pakietów, wszystkie pokoje, jasność/pozycję rolet, sceny, blokady nawadniania, awaryjny panel, rozmiar mobilny i powrót na stronę. Nie testuj wysyłki formularza bez uzgodnienia.

### Sceny od v0.4.16
Kino / TV: noc, pozostałe światła wewnętrzne wyłączone, ogród bez zmian, LED salonu 40%, rolety salonu zamknięte, TV włączony, klimatyzacja salonu 24°C w Comfort/Exclusive. Wychodzę zachowuje porę dnia: w dzień gasi ogród, o zmroku pozostawia ścieżki 40% i drzewa 45%, basen wyłączony. W Exclusive uzbraja pełny alarm, pokazuje pulsujące czerwone czujki w pięciu pomieszczeniach i kończy kadrem posesji z oznaczeniem SECURITY. Alarm można też ręcznie przełączyć w widoku Cały dom. Kino / TV i Idę spać rozbrajają pełną ochronę wnętrza.

### Rozmieszczenie czujek (v0.4.17)
Pięć czujek PIR: salon, kuchnia, sypialnia, łazienka i garaż. Zachowane fragmenty ścian w przekroju pokazują rzeczywiste podparcie, uchwyty i kierunek głowic. Wysokość modelowa 2,4 m; lokalizacje omijają bezpośrednie nawiewy i kierują czujki w głąb pomieszczeń. To ilustracja, nie zweryfikowany projekt detekcji. W rzeczywistej instalacji należy dobrać konkretny model, warunki wilgotności, zasięg i wykonać test przejścia według instrukcji producenta.

### Poprawki v0.4.18
Kino / TV zachowuje wszystkie ustawienia świateł ogrodu. Ogrzewanie podłogowe ma własny włącznik; włączenie lub ustawienie temperatury powyżej obecnej wyłącza wszystkie klimatyzatory, a włączenie klimatyzacji wyłącza ogrzewanie, zachowując obie nastawy. Basen ma ciągłą linię LED: przy zmianie włącz/wyłącz płynna fala z jasną głowicą okrąża basen w 2,75 s; zmiana jasności jest płynna, kolor pochodzi z panelu. Obliczenia mocy uwzględniają blokadę.

### Automatyczna cyrkulacja CWU (v0.4.19)
Comfort/Exclusive: nowe włączenie światła wewnątrz domu (również garażu), TV lub dowolnej klimatyzacji uznawane jest za obecność i uruchamia pompę. Ogród, ogrzewanie podłogowe, ładowanie i nawigacja nie są wyzwalaczami. Cyrkulacja pozostaje włączona do ręcznego wyłączenia lub scen Idę spać/Wychodzę. Kino / TV uruchamia ją, nawet gdy TV i światła były już aktywne. Początkowe włączone oświetlenie oznacza obecność; funkcję można ręcznie wyłączyć w łazience, a następne nowe włączenie urządzenia ją wznowi. Symulacja mocy uwzględnia pompę.

### Ręczny wybór pory dnia (v0.4.20)
Dzień: wszystkie lampy zewnętrzne i LED basenu wyłączone, rolety okienne otwarte w 100%. Wieczór: przywracane ostatnie niezerowe wartości jasności lamp zewnętrznych (w tym LED basenu), rolety bez zmian. Noc: oświetlenie ogrodu jak wieczorem, rolety okienne zamknięte. Regulacje nadal podlegają pakietom i można je zmieniać ręcznie. Brama, alarm, światła wewnątrz i CWU nie zmieniają stanu. Sceny mają własne reguły i nie wywołują tej ręcznej automatyki.

### Podlewanie (v0.4.21)
W Exclusive każde kliknięcie sekcji rozpoczyna pełny cykl od wybranej sekcji (np. 2 → 3 → 1). Po 60 s następuje zmiana sekcji, po 180 s podlewanie się wyłącza. Stop, reset, koszenie i zmiana na niższy pakiet anulują cykl.
