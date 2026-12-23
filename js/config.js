// Po dodaniu filmu wpisz jego nazwę zamiast pustego tekstu, np. "intro.mp4".
const site = {
  email: "daluvolt@gmail.com", // firmowy adres kontaktowy; formularz wysyła przez FormSubmit
  intro: "daluvolt-intro.mp4",
  process: "",
  // Nazwy zdjęć z images/ oraz opis. Pusta lista ukrywa sekcję i link.
  projects: [
    // {image:"dom-01.webp", title:"Dom jednorodzinny", description:"Zakres prac"}
  ],
  // Robocze nazwy i opisy wariantów. movie to nazwa pliku z videos/.
  products: [
    {name:"Exclusive", image:"exclusive.webp", movie:"", lead:"Pełna automatyka rezydencji, od bramy po strefę spa.", detail:"Indywidualny projekt dla całej posesji. Jedną sceną przygotujesz taras na wieczór, włączysz oświetlenie basenu i ustawisz muzykę w ogrodzie."},
    {name:"Essential", image:"essential.webp", movie:"", lead:"Światło i gniazdka w wybranych pomieszczeniach.", detail:"Zacznij od funkcji, których używasz codziennie. Jednym przyciskiem przy drzwiach wyłączysz światła i wybrane gniazdka."},
    {name:"Comfort", image:"comfort.webp", movie:"", lead:"Oświetlenie, rolety i ogrzewanie w rytmie dnia.", detail:"O poranku rolety wpuszczą światło do kuchni, a łazienka będzie już nagrzana. W weekend ten sam scenariusz może zacząć się później."},
    {name:"Advanced", image:"advanced.webp", movie:"", lead:"Cały dom, bezpieczeństwo i energia w jednej aplikacji.", detail:"Po wyjściu dom sprawdzi stan okien, obniży temperaturę i wyłączy światła. Nadwyżka z fotowoltaiki może zasilić podgrzewanie wody."}
  ]
};
