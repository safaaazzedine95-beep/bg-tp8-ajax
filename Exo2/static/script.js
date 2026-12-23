// Variable globale : l'objet de requête, partagé avec doAfficherData
let httpRequest;

function getData() {
    // Étape 1 : instancier l'objet XMLHttpRequest
    httpRequest = new XMLHttpRequest();

    // Étape 2 : paramétrer la requête (méthode GET, route /getData)
    httpRequest.open('GET', '/getData');

    // Étape 3 : dire quoi faire quand la réponse arrive
    // (on donne la fonction SANS parenthèses : on ne l'exécute pas maintenant)
    httpRequest.onreadystatechange = doAfficherData;

    // Étape 4 : envoyer la requête (c'est ici qu'elle part vraiment)
    httpRequest.send();
}

// Appelée à chaque changement d'état de la requête
function doAfficherData() {
    // Étape 1 : la requête est-elle terminée ? (readyState passe par 1, 2, 3, puis 4=DONE)
    if (httpRequest.readyState === XMLHttpRequest.DONE) {
        // Étape 2 : le serveur a-t-il répondu OK ?
        if (httpRequest.status === 200) {
            // Étape 3 : texte brut de la réponse (JSON)
            const reponse = httpRequest.responseText;
            // Étape 4 : JSON -> tableau JavaScript
            const persons = JSON.parse(reponse);
            // Étape 5 : créer le <table> avec son en-tête
            const table = createTable();
            // Étape 6 : une ligne par personne
            for (const person of persons) {
                insertRow(person, table);
            }
            document.body.append(table);
        } else {
            alert('Petit soucis');   // données non reçues
        }
    }
}

// Crée (ou recrée) le tableau avec la ligne d'en-têtes
function createTable() {
    // Si un ancien tableau existe, on le supprime (évite l'accumulation)
    const ancien = document.getElementById("tableData");
    if (ancien) ancien.remove();

    const table = document.createElement("table");
    table.setAttribute("id", "tableData");
    table.setAttribute("border", 1);

    const row = document.createElement("tr");
    // Une cellule d'en-tête <th> par colonne
    for (const titre of ["Id", "Nom", "Prénom", "Points"]) {
        const th = document.createElement("th");
        th.innerText = titre;
        row.append(th);
    }
    table.append(row);
    return table;
}

// Ajoute une ligne <tr> pour une personne
function insertRow(person, table) {
    const row = document.createElement("tr");
    // Une cellule <td> par champ du dictionnaire JSON
    for (const champ of ["id", "nom", "prenom", "points"]) {
        const td = document.createElement("td");
        td.innerText = person[champ];
        row.append(td);
    }
    table.append(row);
}