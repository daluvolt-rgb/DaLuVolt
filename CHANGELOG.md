# Historia wersji

## v0.4.25 — 2026-12-30
- W Essential dodano symulację sceny „Wychodzę” oraz listę możliwości zależnych od etapu prac i instalacji. Uwzględniono opcjonalne rolety i usunięto wzmianki o gniazdkach.

## v0.4.24 — 2026-12-30
- W opisie pakietu Essential dodano harmonogram oświetlenia, przykład sceny „Wychodzę” i dobór modułów Wi-Fi lub Zigbee do instalacji i aplikacji.

## v0.4.23 — 2026-12-28
- Przywrócono pierwotny układ opisów wokół logo i poprawiono linie prowadzące do pioruna oraz liter LU.

## v0.4.22 — 2026-12-28
- W sekcji „O nas” poprawiono diagram logo. Linie od opisów DA, pioruna i LU wskazują właściwe elementy znaku także w powiększeniu.

## v0.4.21 — 2026-12-28
- W DEMO podlewanie przechodzi przez trzy sekcje po 60 s i wyłącza się. Kliknięcie sekcji restartuje cykl. Dodano odliczanie i Stop.
- Bezpośrednio pod filmem widać ofertę. Pozostały kafelek DEMO pod pakietami i skrót w menu.

## v0.4.20 — 2026-12-25
- Ręczny wybór dnia gasi oświetlenie ogrodu i otwiera rolety; wieczór przywraca ostatnie dodatnie poziomy oświetlenia ogrodu, noc dodatkowo zamyka rolety. Sceny zachowują własne ustawienia, niezależnie od ręcznego wyboru pory dnia.

## v0.4.19 — 2026-12-25
- W Comfort i Exclusive nowe włączenie światła wewnątrz domu, telewizora lub klimatyzacji automatycznie uruchamia cyrkulację CWU. Kino / TV uruchamia ją także przy już aktywnych urządzeniach, a Idę spać i Wychodzę ją wyłączają. Pozostawiono sterowanie ręczne i symulację poboru.

## v0.4.18 — 2026-12-25
- Scena Kino / TV zachowuje oświetlenie ogrodu.
- Dodano włącznik ogrzewania podłogowego i wzajemną blokadę grzania z klimatyzacją.
- Dodano linię LED wokół basenu z płynnym efektem komety przy zapalaniu i gaszeniu.

## v0.4.17 — 2026-12-25
- Przeniesiono czujki ruchu we wszystkich pięciu pomieszczeniach na ściany, na przykładową wysokość 2,4 m. Dodano mocowania, obrócone głowice PIR, fragmenty ścian w przekroju i poprawiono kadr uzbrajania.

## v0.4.16 — 2026-12-25
- Kino / TV przygotowuje dom w nocy, wyłącza pozostałe światła, ustawia LED salonu 40% i klimatyzację 24°C.
- Wychodzę nie zmienia pory dnia, dobiera oświetlenie ogrodu i uzbraja alarm w Exclusive. Dodano pięć czujek 3D z czerwonym pulsowaniem, przekrój podczas uzbrajania i znacznik SECURITY w kadrze posesji.

## v0.4.15 — 2026-12-25
- Ujednolicono przełączniki klimatyzacji z pozostałymi urządzeniami.
- W Energii nazwano ogrzewanie podłogowe i zastosowano kompaktowy poziomy termostat z nastawą ± oraz stanem grzania; dotychczasowe zasady symulacji mocy bez zmian.

## v0.4.14 — 2026-12-25
- Ujednolicono panel: pozostaje tylko panel DaLuVolt, bez przełącznika i zewnętrznych kart HA.
- Dodano niezależną klimatyzację w kuchni i sypialni, jednostki 3D, strumienie chłodzenia i sumowanie poboru. Wszystkie termostaty mają okrągłe pokrętło, nastawę ± i przykładową temperaturę wnętrza; sceny Idę spać i Wychodzę wyłączają każdą klimatyzację.

## v0.4.13 — 2026-12-24
- Kamera z drona automatycznie podnosi się i skraca dystans za kosiarką w pobliżu drzew, ograniczając zasłonięcie robota podczas dojazdu i powrotu do stacji.

## v0.4.12 — 2026-12-24
- Kliknięcie kosiarki w modelu lub przycisku Robot 3D uruchamia płynny widok z drona za robotem; kamera podąża za kierunkiem jazdy i pokazuje ślady koszenia. Gesty i wybór pomieszczenia nadal przywracają sterowanie ręczne lub zwykły kadr.

## v0.4.11 — 2026-12-24
- Robot stopniowo pozostawia ślady koszenia w dwóch naturalnych odcieniach zieleni, wyłącznie na przejechanych rzędach. Wstrzymanie i wznowienie nie kasują skoszonego trawnika; reset przywraca pierwotny wygląd. Uporządkowano dojazd, nawroty i powrót do stacji.

## v0.4.10 — 2026-12-24
- Doprecyzowano punkt przybliżenia na trawniku: zoom wokół kursora lub środka gestu uwzględnia perspektywę i przecięcie promienia z gruntem, zamiast zakładać płaszczyznę kadru.

## v0.4.9 — 2026-12-24
- Ulepszono nawigację kamery: przybliżanie i oddalanie dwoma palcami, przesuwanie kadru dwoma palcami, obrót jednym palcem we wszystkich widokach; na komputerze rolka, prawy przycisk lub Shift i przeciąganie, a także klawiatura.
- Przybliżanie uwzględnia położenie palców lub kursora. Ręczne sterowanie przejmuje kamerę ze sceny i śledzenia robota; wybór pomieszczenia lub Cały dom przywraca ustalony kadr. Gesty nie blokują przewijania panelu.

## v0.4.8 — 2026-12-24
- Poprawiono przycinanie powierzchni w awaryjnym rendererze Canvas2D przy bliskim ujęciu kamery, aby trawnik pozostawał widoczny pod robotem. Poprawiono kolejność rysowania jego kół i obudowy.

## v0.4.7 — 2026-12-24
- Ulepszono własny model robota koszącego inspirowany Segway Navimow H: zaokrąglona szaro-pomarańczowa obudowa, koła z bieżnikiem, kamera, dioda stanu, stacja dokująca i obrót kół podczas jazdy.
- W ogrodzie w pakiecie Exclusive dodano przycisk Robot 3D, który pozwala obserwować z bliska pracę robota. Zachowano logikę koszenia i podlewania.

## v0.4.6 — 2026-12-24
- Sceny odtwarzają kolejno ujęcia kamery i rzeczywiste zmiany stanu symulacji: osobne zbliżenia TV, klimatyzacji, rolet i bramy, gaszenie lub zapalanie świateł w pokojach oraz ogród.
- Pokaz pomija niezmieniane urządzenia i funkcje spoza pakietu, synchronizuje HA na każdym etapie, wyświetla postęp i pozwala przerwać sekwencję. Idę spać i Wychodzę kończą widokiem posesji, Kino pozostaje w salonie.

## v0.4.5 — 2026-12-24
- Ulepszono sportowy model samochodu elektrycznego i jego ustawienie przodem do bramy; brama nie wysuwa się ponad dach.
- Klimatyzacja ma oryginalną kartę HA z trybem chłodzenia i nastawą temperatury oraz animowane fale powietrza.
- Dodano bieżącą symulację poboru i produkcji PV, przepływy z sieci i do sieci (prędkość zależna od mocy), z uwzględnieniem nastaw i urządzeń.
- Zostawiono trzy sceny: Idę spać, Kino / TV (LED 50%) i Wychodzę. Najpierw zmienia się kamera, następnie urządzenia; oświetlenie i rolety przechodzą płynnie.

## v0.4.4 — 2026-12-24
- Telewizor wyświetla istniejący film DaLuVolt bez dźwięku (także w rendererze Canvas2D), dodano czytelne animacje klimatyzacji, cyrkulacji CWU i ładowania samochodu.
- Widok całego domu ma wyłącznie funkcje zewnętrzne; usunięto ekspres i deszcz.
- Wzmocniono widoczność strumieni podlewania; aktywacja podlewania zatrzymuje kosiarkę, zmiana sekcji wyłącza poprzednią. Zdarzenia HA są synchronizowane po przetworzeniu całej zmiany.

## v0.4.3 — 2026-12-24
- Sceny przeniesiono do wizualizacji; na telefonie model i wybór pomieszczeń pozostają widoczne podczas przewijania urządzeń.
- Rozdzielono powierzchnie tarasu, płytek, basenu i gruntu oraz poprawiono precyzję głębi i odbicia wody.
- Energia pokazuje całą posesję; ogrzewanie ma nastawę temperatury w karcie HA i panelu awaryjnym. Usunięto przełącznik nadwyżek PV.

## v0.4.2 — 2026-12-24
- Poprawiono kolejność rysowania gruntu, tarasu, basenu oraz dużych powierzchni w uproszczonym rendererze 3D.
- Dostosowano kadrowanie widoku całej posesji.

## v0.4.1 — 2026-12-24
- Dodano niezależny renderer programowy Canvas2D dla przeglądarek bez WebGL: ten sam przestrzenny model, sterowanie i animacje w uproszczonej jakości.
- Dookreślono nazwy urządzeń na widoku całego domu. Zweryfikowano oryginalne osadzane karty Home Assistant.

## v0.4.0 — 2026-12-24
- Dodano pierwszą wersję samodzielnego demo Smart Villa 190: model koncepcyjny 3D, przełącznik pakietów, pomieszczenia, sceny dnia/nocy, ogród i symulacja energii.
- Oryginalne osadzane karty Home Assistant z symulowanym backendem, panel DaLuVolt jako alternatywa oraz blokady funkcji w zależności od pakietu i pogody.
- Wszystkie trzy przyciski demo otwierają nową aplikację; film, oferta i formularz zachowane. Dodano dokumentację kolejnych etapów.

## v0.3.5 — 2026-12-24
- Uproszczono ofertę do trzech produktów: Essential, Comfort i Exclusive (połączono Advanced i Exclusive).
- Wyróżniono Comfort jako rekomendowany złotą ramką; dostosowano opisy, porównanie i układ kart, zachowując oddzielny kafelek Demo.
- Zaktualizowano zasady projektu i README. Film, demo, formularz i istniejące zdjęcia bez zmian.

## v0.3.4 — 2026-12-23
- Dodano wspólne instrukcje dla asystentów AI i współpracowników (AGENTS.md) oraz odsyłacze dla innych narzędzi.
- Zaktualizowano README, w tym opis wersjonowania i formularza Web3Forms.
- Bez zmian wyglądu i funkcji strony.

## v0.3.3 — 2026-12-23
- Zdjęcie nowoczesnego domu w tle sekcji „Dom, który myśli za Ciebie.” z przyciemnieniem i kadrowaniem dla telefonów.
- Film oraz działanie demo i formularza bez zmian.

## v0.3.2 — 2026-12-23
- Zmieniono dostawcę wysyłki formularza na Web3Forms.
- Zachowano wysyłkę bez przeładowania strony i obsługę błędów.

## v0.3.1 — 2026-12-23
- Wysyłka formularza asynchronicznie, bez przechodzenia na zewnętrzną stronę.
- Przy awarii lub braku potwierdzenia treść zostaje w formularzu; dostępne są ponowienie, bezpośredni e-mail oraz skopiowanie zgłoszenia.
- Informacje o błędach i przyjęciu formularza wyświetlają się na stronie.

## v0.3.0 — 2026-12-23
- Formularz ofertowy z wysyłką przez FormSubmit na daluvolt@gmail.com (wymaga jednorazowej aktywacji odbiorcy).
- Temat wiadomości: [Oferta] Nowe zapytanie ze strony DA LU VOLT.
- Pole e-mail do odpowiedzi, zabezpieczenie antyspamowe i strona potwierdzenia.

## v0.2.1 — 2026-12-23
- Jednolite czarne tło wokół filmu, bez prześwitów poprzedniego zdjęcia.

## v0.2.0 — 2026-12-23
- Film prezentacyjny na początku strony, automatycznie odtwarzany bez dźwięku (z możliwością jego włączenia), z pauzą i pełnym ekranem.
- Zachowany cały kadr filmu na małych ekranach i wersja zoptymalizowana do Internetu.
- Numer wersji w stopce.

## v0.1.0 — wersja początkowa
- Modułowa strona DA LU VOLT z interaktywnym demo.
- Punkt odtworzenia: commit `0eaf03aff93c6222b63b06c517d290a6c142aded`.

