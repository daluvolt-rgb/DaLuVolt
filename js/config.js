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
    {
      name:"Essential", image:"essential.webp", movie:"",
      lead:"Oświetlenie w aplikacji, harmonogramy i scena „Wychodzę”.",
      detail:"Jesteś już w drodze i nie wiesz, czy w kuchni nadal świeci się światło? Sprawdź w aplikacji i zgaś je zdalnie. A gdy wychodzisz, jednym dotknięciem wyłącz wszystkie wybrane światła.",
      scene:{name:"Wychodzę", rooms:["Kuchnia","Salon","Hol"]},
      features:[
        ["Sterowanie oświetleniem", "Budujesz dom? Zaplanujemy, którymi światłami chcesz sterować. W gotowym mieszkaniu sprawdzimy, co można podłączyć do istniejącej instalacji."],
        ["Harmonogramy", "Ustaw godzinę, o której wieczorem zapali się lampa w salonie."],
        ["Rolety jako opcja", "Jeśli napędy i instalacja na to pozwalają, z telefonu podniesiesz i opuścisz rolety."],
        ["Dobór modułów", "Porównamy rozwiązania różnych producentów i zaproponujemy moduły Wi-Fi lub Zigbee pasujące do Twojej instalacji i aplikacji."]
      ]
    },
    {name:"Comfort", image:"comfort.webp", movie:"", recommended:true, lead:"Oświetlenie, rolety, ogrzewanie, klimatyzacja i automatyzacje.", detail:"O poranku rolety wpuszczą światło do kuchni, a łazienka będzie już nagrzana. W weekend ten sam scenariusz może zacząć się później. Ogrzewanie i klimatyzacja dostosują się do wybranych ustawień."},
    {name:"Exclusive", image:"exclusive.webp", movie:"", lead:"Cały dom i posesja: bezpieczeństwo, fotowoltaika, energia, ogród i basen.", detail:"Indywidualny projekt obejmuje również fotowoltaikę, ogród, bramę, basen lub strefę spa. Po wyjściu dom sprawdzi stan okien, obniży temperaturę i wyłączy światła. Nadwyżka z fotowoltaiki może zasilić podgrzewanie wody, a wieczorna scena przygotować taras, muzykę w ogrodzie i oświetlenie basenu."}
  ]
};
