// Po dodaniu filmu wpisz jego nazwę zamiast pustego tekstu, np. "intro.mp4".
const site = {
  email: "daluvolt@gmail.com", // firmowy adres kontaktowy; formularz wysyła przez Web3Forms
  intro: "daluvolt-intro.mp4",
  process: "",
  // Nazwy zdjęć z images/ oraz opis. Pusta lista ukrywa sekcję i link.
  projects: [
    // {image:"dom-01.webp", title:"Dom jednorodzinny", description:"Zakres prac"}
  ],
  // Trzy poziomy oferty, od podstaw do pełnej automatyki. movie to nazwa pliku z videos/.
  products: [
    {name:"Essential", image:"essential.webp", movie:"", lead:"Światła i gniazdka w aplikacji, harmonogramy i proste sceny.", detail:"Zacznij od jednego pokoju. W aplikacji sprawdzisz, czy światło jest włączone, i ustawisz godzinę, o której zapali się lampa w salonie. Przy wyjściu jednym dotknięciem uruchomisz scenę „Wychodzę” – zgasisz światła i wyłączysz wybrane gniazdka. Do Twojej instalacji dobierzemy moduły Wi-Fi lub Zigbee różnych producentów, zgodne z wybraną aplikacją."},
    {name:"Comfort", image:"comfort.webp", movie:"", recommended:true, lead:"Oświetlenie, rolety, ogrzewanie, klimatyzacja i automatyzacje.", detail:"O poranku rolety wpuszczą światło do kuchni, a łazienka będzie już nagrzana. W weekend ten sam scenariusz może zacząć się później. Ogrzewanie i klimatyzacja dostosują się do wybranych ustawień."},
    {name:"Exclusive", image:"exclusive.webp", movie:"", lead:"Cały dom i posesja: bezpieczeństwo, fotowoltaika, energia, ogród i basen.", detail:"Indywidualny projekt obejmuje również fotowoltaikę, ogród, bramę, basen lub strefę spa. Po wyjściu dom sprawdzi stan okien, obniży temperaturę i wyłączy światła. Nadwyżka z fotowoltaiki może zasilić podgrzewanie wody, a wieczorna scena przygotować taras, muzykę w ogrodzie i oświetlenie basenu."}
  ]
};
