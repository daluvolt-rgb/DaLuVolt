# DA⚡LU VOLT

Inteligentne domy — Wrocław i okolice. Oficjalna strona Damiana i Łukasza.

- [Strona na GitHub Pages](https://daluvolt-rgb.github.io/DaLuVolt/)
- [Zasady współpracy i instrukcje dla AI — AGENTS.md](AGENTS.md)
- [Historia wersji — CHANGELOG.md](CHANGELOG.md)

## Praca ze stroną

Otwórz index.html w przeglądarce. Nie potrzeba instalacji, npm ani kompilacji. Przy edycji zachowaj strukturę katalogów oraz ścieżki względne, żeby strona działała również pod /DaLuVolt/.

**Przed zmianami każdy współpracownik i asystent AI powinien przeczytać AGENTS.md.** To obowiązujące ustalenia dotyczące wersjonowania, wyglądu, funkcji, testowania i publikowania. Każda ukończona zmiana ma kolejny numer w stopce, w parametrach CSS/JS, w CHANGELOG i komunikacie commita.

## GitHub Pages

W Settings → Pages → Build and deployment: Deploy from a branch, main, / (root). Po zapisaniu zmian w main zweryfikuj wdrożenie w Actions. Historia Git umożliwia cofnięcie zmian; parametr ?v= na adresie strony pomaga w odświeżaniu, a nie przełącza historycznych wersji.

## Struktura

- index.html — sekcje, menu, teksty, formularz i demo. css/style.css — wygląd. js/main.js — interakcje.
- js/config.js — pakiety, realizacje, nazwy filmów. Trzy produkty to Essential, Comfort (wyróżniony złotą ramką) i Exclusive; oddzielny kafelek Demo pozostaje dostępny.
- images/dom.webp — okładka filmu i tło sekcji wprowadzającej; images/demo.webp — kafelek demo; images/advanced.webp — również symulacja salonu. Zdjęcia domów są ilustracyjne. images/logo.webp — oryginalny znak firmy; images/logo-opis.webp — opis symboliki.
- Filmy włóż do videos i wpisz w konfiguracji nazwę, np. intro: "intro.mp4". Pole process to film o pracy zespołu. Pole movie dotyczy danego produktu. Używaj wersji skompresowanych do internetu.
- W projects dopisz prawdziwe realizacje zgodnie z przykładem. Sekcja i link w menu pojawią się automatycznie.
- Formularz wysyła zapytanie asynchronicznie przez Web3Forms do daluvolt@gmail.com z tematem zaczynającym się od [Oferta]. Przy błędzie udostępnia ponowienie, mailto i kopiowanie treści. Nie wymaga własnego backendu.
- Demo Smart Villa 190 jest samodzielną aplikacją w katalogu [demo/](demo/README.md): trzy pakiety, interaktywny model 3D, sceny, Home Assistant (osadzane oryginalne karty) oraz awaryjny panel DaLuVolt. Nie łączy się z fizycznymi urządzeniami. Uruchom przez HTTP, nie przez file://; moduły zewnętrzne wymagają internetu.
- Nie dodawaj haseł ani prywatnych kluczy do plików strony.
