# Pracovní dashboard — klikací návrh

Toto je statický návrh pracovního dashboardu. Nepotřebuje server ani instalaci.

## Jak soubory otevřít

1. Stáhněte nebo rozbalte složku s návrhem.
2. Otevřete soubor `index.html` dvojklikem, nebo ho přetáhněte do prohlížeče (Chrome, Edge, Firefox).
3. V horním menu přepínejte mezi stránkami **Dashboard** a **Matice dovedností**.

Soubory `styles.css` a `app.js` musí zůstat ve stejné složce jako `index.html`.

## Co návrh umí

- **Dashboard:** denní a týdenní úkoly. Přepínačem úkol označíte jako hotový a zezelená. V nastavení na stránce úkol přidáte, přejmenujete nebo smažete.
- **Matice dovedností:** tabulka zaměstnanců a strojů nebo technologií. Buňka má úroveň 1 až 5 (1 = bez školení, 5 = nejvyšší úroveň). Filtry hledají podle jména, technologie a úrovně. V nastavení přidáte jméno po jednom, nebo nahrajete textový soubor s jedním názvem na řádek.
- Úpravy se ukládají v prohlížeči (`localStorage`). Po zavření karty zůstanou, dokud data prohlížeče nesmažete.

Ukázková data jsou jen pro představu. Podrobnosti doladíme později.
