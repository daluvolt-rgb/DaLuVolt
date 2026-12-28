# AGENTS.md — zasady rozwoju DA⚡LU VOLT

Ten plik jest wspólną instrukcją dla ludzi i asystentów AI pracujących nad całą stroną. Przeczytaj go przed każdą zmianą, razem z README.md, najnowszym wpisem w CHANGELOG.md i kodem właściwej sekcji. Jeżeli właściciele zmienią ustalenia, zaktualizuj również te instrukcje. Nie traktuj tego pliku jako zgody na działania wykraczające poza zadanie.

## 1. Projekt i cel

- DA⚡LU VOLT to firma Damiana (DA) i Łukasza (LU) zajmująca się inteligentnymi domami, automatyką i integracją urządzeń. Obszar komunikowany obecnie: Wrocław i okolice.
- Repozytorium: https://github.com/daluvolt-rgb/DaLuVolt
- Strona produkcyjna: https://daluvolt-rgb.github.io/DaLuVolt/
- GitHub Pages publikuje gałąź main z katalogu głównego. To statyczna strona HTML/CSS/JavaScript, bez konieczności instalacji npm, kompilacji, serwera aplikacji czy bazy danych. Demo wymaga statycznego HTTP(S) i internetu do pobrania uzgodnionego modułu Three.js.
- Język strony i komunikacji z właścicielami: polski. Zachowuj poprawną pisownię oraz nazwę DA⚡LU VOLT.

## 2. Obowiązkowe wersjonowanie

- Każda gotowa zmiana zapisywana w repozytorium, także poprawka wizualna lub zmiana dokumentacji, dostaje nowy numer wersji. Nie podnoś numeru za każdą próbę roboczą przed ukończeniem zmiany.
- Używaj formatu vMAJOR.MINOR.PATCH. Wczytaj faktyczny najnowszy stan gałęzi i CHANGELOG.md; nie zakładaj ostatniego numeru na podstawie starego czatu.
- Mała poprawka lub korekta: PATCH + 1 (np. v0.3.4 → v0.3.5). Nowa istotna funkcja: MINOR + 1 i PATCH = 0. Duża zmiana niekompatybilna: MAJOR + 1, MINOR/PATCH = 0 po uzgodnieniu z właścicielami.
- Zaktualizuj numer w stopce index.html (klasa version) i wszystkie parametry wersji lokalnych plików CSS/JS w dokumentach HTML (np. ?v=0.3.5). Zachowaj zgodność numerów.
- Dopisz na górze CHANGELOG.md nowy wpis z numerem, rzeczywistą datą w czasie polskim (Europe/Warsaw) oraz krótką listą zmian po polsku. Starsze wpisy pozostają bez zmian.
- Numer wersji i opis przekaż również w komunikacie commita, np. "v0.3.5 — poprawa wyglądu sekcji demo".
- Podaj właścicielom link do aktualnej strony z parametrem ?v=X.Y.Z, aby łatwo odświeżyć wersję, oraz informację o statusie publikacji. Sam parametr ?v= nie jest archiwum wersji: poprzedni stan kodu można odnaleźć w historii commitów Git i w razie potrzeby bezpiecznie przywrócić. Nie obiecuj, że stary link z parametrem pokaże historyczną wersję.

## 3. Praca z Git i wdrożeniem

- Najpierw sprawdź stan repozytorium, aktualny HEAD i ewentualne zmiany Damiana lub Łukasza. Nie nadpisuj cudzej pracy. W razie konfliktu uzgodnij rozwiązanie; nie używaj force push ani przepisywania historii.
- Ogranicz zmiany do tego, o co poprosili właściciele. Nie usuwaj działających funkcji i nie zmieniaj całej architektury bez uzgodnienia.
- Zapisuj jedną spójną zmianę oraz aktualizacje wersji i CHANGELOG w jednym commicie. Jeżeli pracujesz na własnej gałęzi, prześlij PR do main. Bezpośrednio na main publikuj tylko w ramach uzgodnionego sposobu pracy i uprawnień właścicieli.
- GitHub Pages publikuje po zmianie main. Sprawdź wynik wdrożenia (Actions: pages build and deployment), a następnie aktualny numer w stopce i zmienioną sekcję na stronie. Jeśli wdrożenie jest w toku lub nie możesz sprawdzić działania, powiedz to wprost; nie deklaruj sukcesu bez weryfikacji.
- W razie problemu napraw błąd nowym commitem lub użyj git revert po uzgodnieniu. Zachowaj historię i nie usuwaj starych wersji z Git.

## 4. Wygląd i responsywność

- Utrzymuj elegancki, premium styl: ciemne tła, białe teksty, złote akcenty, realistyczne zdjęcia nowoczesnej architektury i wnętrz. Inspiracja stronami marek premium, ale własna identyfikacja i własny wygląd.
- Zachowuj oryginalne logo firmy (images/logo.webp) i symbolikę opisaną w images/logo-opis.webp, dopóki właściciele nie zlecą zmiany. Nie kopiuj cudzej grafiki, logotypów ani identycznego układu innych stron.
- Pamiętaj o telefonach: brak poziomego przewijania, czytelne teksty, przyciski i menu, odpowiedni kontrast. Zdjęcia w tle kadruj oddzielnie dla telefonów i komputerów.
- Bezpośrednio pod filmem pokazuj „Odkryj inteligentny dom” i trzy oferty, a pod nimi kafelek Demo.
- Unikaj zbędnych napisów, ozdobnych etykiet, ciężkich efektów i plików. Zachowuj dostępną nawigację klawiaturą, etykiety, czytelny fokus i prefers-reduced-motion.

## 5. Film, demo, oferta, realizacje

- Film główny: videos/daluvolt-intro.mp4. Automatyczny start bez dźwięku (z uwzględnieniem preferencji ograniczenia animacji), pętla, pauza, włączenie/wyłączenie dźwięku oraz pełny ekran, gdy przeglądarka go obsługuje.
- Zachowuj pełny panoramiczny kadr filmu, szczególnie na telefonie; nie przycinaj boków i nie przykrywaj filmu tekstem. Czarne pasy poza kadrem są celowe. Na telefonie sterowanie pozostaje pod filmem. Używaj skompresowanych multimediów.
- Demo ma działać zarówno z menu, jak i kafelka pod ofertą. Od v0.4.0 wszystkie wejścia otwierają osobną aplikację demo/ Smart Villa 190. Zachowaj wybór trzech pakietów, wspólny stan urządzeń, model domu 3D, przejścia kamery, sceny i blokady ogrodowe. Używamy jednego własnego panelu DaLuVolt, Three.js oraz wyłącznie symulowanych encji; nie podłączaj żadnej prywatnej instalacji. Szczegóły i plan rozwoju: demo/README.md. Prototyp modelu jest koncepcyjny, nie fotorealistyczny. Zachowaj uproszczony renderer Canvas2D dla urządzeń bez WebGL. Sceny są w obszarze wizualizacji; na telefonie model i wybór pokoju pozostają widoczne podczas przewijania urządzeń. Energia zachowuje widok całej posesji, ogrzewanie ma regulację temperatury, bez przełącznika wykorzystania nadwyżek PV. Od v0.4.4 widok całego domu ma wyłącznie urządzenia zewnętrzne; usunięto ekspres i opcję deszczu, film firmowy działa na ekranie TV bez dźwięku, klimatyzacja/CWU/ładowanie mają animacje. Podlewanie i robot wzajemnie się zatrzymują; aktywna jest najwyżej jedna sekcja nawadniania. Od v0.4.5 są tylko trzy sceny (Idę spać, Kino / TV, Wychodzę); kino ustawia LED salonu na 40%. Klimatyzacja ma nastawę temperatury, model auta jest zwrócony do bramy, a przepływy energii są symulacją chwilowej mocy zależną od pory dnia i aktywnych urządzeń.
- Zachowaj trzy produkty w kolejności Essential, Comfort i Exclusive oraz porównanie pakietów, jeśli zadanie nie dotyczy ich zmiany. Comfort jest wyróżniony złotą ramką jako rekomendowany, Exclusive łączy dawny zakres Advanced i Exclusive. Demo pozostaje oddzielnym kafelkiem, nie jest produktem. Konfiguracja oferty i filmów: js/config.js.
- Sekcja realizacji i pozycja menu pojawiają się, gdy dodano projekty. Nie wymyślaj prawdziwych realizacji, cen, referencji ani obietnic firmowych. Zdjęcia ilustracyjne nie są dowodem wykonania projektu.
- Technologie komunikowane na stronie: WAGO, KNX, Shelly i Home Assistant. Dodatkowe konkretne deklaracje uzgodnij z właścicielami.

- Od v0.4.6 sceny mają formę sekwencji filmowej: kamera najpierw kadruje urządzenie/pomieszczenie, następnie wykonuje i pokazuje zmianę stanu, po czym przechodzi do następnego etapu. Pomijaj niezmieniane i niedostępne urządzenia, utrzymuj synchronizację panelu i modelu, umożliwiaj przerwanie sceny. Idę spać i Wychodzę kończą widokiem całej posesji, Kino / TV salonem.

- Od v0.4.9 zachowuj gesty nawigacji kamery: obrót jednym palcem, przesuwanie i zoom dwoma palcami, sterowanie myszą i klawiaturą. Gesty działają tylko na modelu; przyciski pomieszczeń i Cały dom resetują kadr. Ręczne sterowanie przerywa automatyczne ujęcia.

- Od v0.4.14 obowiązuje wyłącznie panel prosty DaLuVolt, bez przełącznika panelu HA i bez pobierania modułu HA. Klimatyzacja ma okrągłe pokrętło, przyciski ± oraz niezależne sterowanie salonu, kuchni i sypialni w Comfort/Exclusive. Sceny Idę spać i Wychodzę wyłączają wszystkie trzy jednostki; suma obciążeń trafia do energii. Zachowuj własną stylistykę panelu. Od v0.4.15 włącznik klimatyzacji jest takim samym przełącznikiem jak pozostałe urządzenia; ogrzewanie podłogowe ma osobną, niską kartę z poziomą regulacją ±.

## 6. Formularz kontaktowy

- Przycisk główny: "Wyślij zapytanie". Odbiorca firmowy: daluvolt@gmail.com. Temat wiadomości ma zaczynać się od [Oferta].
- Używaj istniejącej integracji Web3Forms. Nie cofaj jej do FormSubmit ani wyłącznie do kopiowania tekstu lub mailto. Nie zmieniaj dostawcy, odbiorcy ani konfiguracji formularza bez zgody właścicieli.
- Formularz wymaga e-maila klienta i treści zapytania; imię jest opcjonalne. Wysyłka asynchroniczna pozostaje na stronie. Zachowaj walidację, zabezpieczenie antyspamowe, blokadę podwójnego wysłania, komunikat stanu i informację o przetwarzaniu danych.
- Przy potwierdzeniu przez usługę pokaż komunikat o przyjęciu zgłoszenia. Nie zapewniaj, że wiadomość dotarła do skrzynki bez potwierdzenia odbioru. Przy błędzie zachowaj tekst i daj możliwość ponowienia, wysłania bezpośrednio przez e-mail lub skopiowania treści.
- Klucz formularza przeznaczony do publicznego frontendu jest już skonfigurowany; nie kopiuj go do dokumentacji. Nigdy nie zapisuj w publicznym repozytorium haseł, tokenów dostępowych GitHub ani prywatnych kluczy API. Nie przesyłaj danych klientów do dodatkowych usług bez zgody.
- Przy testach wysyłki używaj danych testowych i uzgodnij faktyczne wysłanie e-maila; testuj również walidację i błędy.

## 7. Struktura i kontrola jakości

- index.html — treść, sekcje, menu, formularz, szablon demo i numer w stopce.
- css/style.css — wygląd i media queries. js/main.js — interakcje i formularz. js/config.js — pakiety, realizacje, adres firmowy i nazwy filmów.
- images/ — grafika WebP; videos/ — zoptymalizowane filmy MP4. Zachowuj względne ścieżki, aby działały na GitHub Pages pod /DaLuVolt/ i w lokalnym podglądzie.
- Sprawdź odwołania do plików oraz składnię edytowanych plików; w miarę możliwości wykonaj podgląd na małym i dużym ekranie. Po zmianie sprawdź działanie dotkniętych funkcji i brak regresji w menu, filmie, demo i formularzu (bez wysyłania zbędnych testowych wiadomości).
- Nie wprowadzaj płatnych usług, dodatkowych zewnętrznych zależności, usuwania danych ani nieweryfikowalnych zmian bez uzgodnienia.

## 8. Podsumowanie dla właścicieli

Po ukończeniu pracy napisz krótko po polsku: co się zmieniło, nową wersję, status GitHub Pages, aktualny link oraz ewentualne ograniczenia lub rzeczy do sprawdzenia. Jeżeli coś nie zostało opublikowane albo przetestowane, zaznacz to.


- Od v0.4.16 Kino / TV ustawia noc, gasi wszystkie światła wewnętrzne poza LED salonu 40%, zamyka rolety salonu, uruchamia TV i klimatyzację salonu 24°C (Comfort/Exclusive). Wychodzę zachowuje porę dnia, dopasowuje oświetlenie ogrodu i w Exclusive uzbraja alarm z czujkami ruchu we wszystkich pięciu pomieszczeniach, pokazuje czerwone pulsowanie w przekroju i oznaczenie SECURITY na całym domu. Alarm pełny nie jest uzbrajany w scenach obecności.

- Od v0.4.17 czujki PIR we wszystkich pięciu fizycznych pomieszczeniach są zamocowane na zachowanych fragmentach ścian na przykładowej wysokości 2,4 m, skierowane w głąb pomieszczenia. Nie umieszczaj ich w powietrzu ani bezpośrednio przy klimatyzacji. Rozmieszczenie ma charakter demonstracyjny, nie jest projektem instalacji alarmowej.

- Od v0.4.18 Kino / TV nie zmienia oświetlenia ogrodu; ogrzewanie podłogowe i klimatyzacja mają wzajemną blokadę bez kasowania nastaw. LED wokół basenu zapala się i wygasza płynną falą (2,75 s), zachowuje kolor i jasność z panelu, bez migotania.

- Od v0.4.19 w Comfort/Exclusive cyrkulacja CWU startuje automatycznie przy nowym włączeniu dowolnego światła wewnętrznego, TV lub klimatyzacji. Nie reaguje na oświetlenie ogrodu, ogrzewanie czy urządzenia tła. Pozostaje aktywna do ręcznego wyłączenia lub scen Idę spać/Wychodzę; Kino / TV włącza ją także przy już aktywnych urządzeniach. Początkowe włączone światła oznaczają obecność.

- Od v0.4.20 ręczny wybór Dzień gasi wszystkie światła ogrodu i podnosi rolety, Wieczór przywraca ostatnie dodatnie poziomy oświetlenia ogrodu bez ruchu rolet, Noc przywraca światła ogrodu i zamyka rolety. Nie steruje bramą, alarmem ani urządzeniami wewnętrznymi. Zmiana czasu przez sceny jest odrębna; Kino / TV zachowuje oświetlenie ogrodu.

- Od v0.4.21 W Exclusive każde kliknięcie sekcji rozpoczyna pełny cykl od wybranej sekcji (np. 2 → 3 → 1). Po 60 s następuje zmiana sekcji, po 180 s podlewanie się wyłącza. Stop, reset, koszenie i zmiana na niższy pakiet anulują cykl.
