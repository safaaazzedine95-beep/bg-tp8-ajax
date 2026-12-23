// ===== Gestion Persons - Single Page App (AJAX) =====

// Variables globales
var lignes = 0;          // nombre de lignes du tableau
var total_points = 0;    // somme des points
var persons = [];        // tableau JS des personnes

// Appel de init() au chargement
init();

function init() {
    // Au chargement de "/", on affiche directement les données
    getPersons();
}

// Bouton Actualiser
function actualiser() {
    // getPersons va récupérer les données du Serveur
    getPersons();
}

// Requête AJAX GET /api/persons
function getPersons() {
    httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = doAfficherPersons;
    httpRequest.send();
}

// Exécutée quand la réponse arrive
function doAfficherPersons() {
    // Récupérer l'élément tableau
    const table = document.getElementsByTagName("table")[0];
    // Récupérer les lignes (sans l'entête) et les supprimer
    rows = table.getElementsByClassName("row");
    while (rows.length > 0) {
        rows[0].remove();
    }
    // Réinitialiser les compteurs
    lignes = 0;
    total_points = 0;

    // Etape 1: la requête est-elle satisfaite entièrement ?
    if (httpRequest.readyState === XMLHttpRequest.DONE) {
        // Etape 2: traiter la réponse
        if (httpRequest.status === 200) {
            // Etape 3: contenu de la réponse (JSON)
            reponse = httpRequest.responseText;
            // Etape 4: parser le JSON en tableau JS
            persons = JSON.parse(reponse);
            // Etape 5: parcourir le tableau et mettre à jour le DOM
            for (person of persons) {
                doInsert(person.id, person.nom, person.prenom, person.points);
            }
        } else {
            // Données non reçues
            alert('Petit soucis');
        }
    }
}

// Insère une personne dans le tableau HTML et met à jour le résumé
function doInsert(id, nom, prenom, points) {
    lignes++;
    total_points = total_points + points;
    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}

// Dessine une ligne du tableau
function doInsertRowTable(num, nom, prenom, points) {
    table = document.getElementsByTagName("table")[0];
    row = document.createElement("tr");
    row.setAttribute("class", "row");

    col1 = document.createElement("td");
    col2 = document.createElement("td");
    col3 = document.createElement("td");
    col4 = document.createElement("td");
    col5 = document.createElement("td");

    col1.innerText = num;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    // Case à cocher
    chk = document.createElement("input");
    chk.setAttribute("type", "checkbox");
    col5.append(chk);

    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");

    row.append(col1);
    row.append(col2);
    row.append(col3);
    row.append(col4);
    row.append(col5);
    table.append(row);
}

// Met à jour le résumé (nombre de lignes, total des points)
function update_summary() {
    document.getElementById("p1").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Total point(s)= " + total_points;
}

// Bouton Ajouter : insère dans la BD (POST AJAX) puis dans le tableau
function doNewData() {
    elt_nom = document.getElementById("form_nom");
    elt_prenom = document.getElementById("form_prenom");
    elt_points = document.getElementById("form_points");

    nom = elt_nom.value;
    prenom = elt_prenom.value;
    points = parseInt(elt_points.value);

    if (nom == "" || prenom == "" || Number.isNaN(points))
        alert("Formulaire incomplet !");
    else {
        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "api/persons");
        // Type de contenu envoyé : un formulaire
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Fonction anonyme exécutée à l'arrivée de la réponse
        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                resp = JSON.parse(httpRequest.response);
                // Le serveur renvoie l'id de la ligne créée : on l'insère avec les autres données
                id = resp[0]["id"];
                doInsert(id, nom, prenom, points);
                persons.push({id, nom, prenom, points});
            }
        };

        var data = "valNom=" + nom
                 + "&valPrenom=" + prenom
                 + "&valPoints=" + points;

        httpRequest.send(data);

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}