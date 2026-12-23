// ===================================================================
// Gestion Persons : Single Page App (AJAX + service Web REST)
// ===================================================================

// Variables globales
var persons = [];       // tableau JS des personnes affichées
var lignes = 0;         // nombre de lignes du tableau HTML
var total_points = 0;   // somme des points
var httpRequest;        // objet XMLHttpRequest partagé

// ------------------- Initialisation -------------------
function init(){
    // Au chargement de la page, on récupère les données du serveur
    getPersons();
}

// Bouton Actualiser : recharge les données depuis le serveur
function actualiser(){
    // getPersons va récupérer les données du serveur
    getPersons();
}

// ------------------- SELECT (GET /api/persons) -------------------
function getPersons(){
    // Requête AJAX GET Persons
    httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = doAfficherPersons;
    httpRequest.send();
}

function doAfficherPersons(){
    // Récupérer l'élément tableau
    const table = document.getElementsByTagName("table")[0];
    // Récupérer les lignes (sans l'en-tête) et les supprimer
    rows = table.getElementsByClassName("row");
    while (rows.length > 0) {
        rows[0].remove();   // HTMLCollection "vivante" : on supprime la 1ère
    }
    // Réinitialiser les compteurs
    lignes = 0;
    total_points = 0;

    // Ce que je fais quand la réponse arrive
    // Etape 1 : je vérifie que ma requête est satisfaite entièrement
    if (httpRequest.readyState === XMLHttpRequest.DONE) {
        // Etape 2 : traiter la réponse
        if (httpRequest.status === 200) {
            // Etape 3 : extraire le contenu de la réponse (JSON)
            reponse = httpRequest.responseText;
            // Etape 4 : parser le JSON en tableau JS
            persons = JSON.parse(reponse);
            // Etape 5 : parcourir le tableau et mettre à jour le DOM
            for (person of persons) {
                doInsert(person.id, person.nom, person.prenom, person.points);
            }
        } else {
            // Données non reçues
            alert('Petit soucis');
        }
    }
}

// ------------------- Insertion dans le tableau HTML -------------------
// (id fourni par la base de données)
function doInsert(id, nom, prenom, points){
    lignes++;
    // num = lignes;   (ne sert plus : on utilise l'id de la BD)
    total_points = total_points + points;

    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}

// Dessine une ligne du tableau (6 colonnes)
function doInsertRowTable(num, nom, prenom, points){
    const table = document.getElementsByTagName("table")[0];

    // Création de la ligne
    row = document.createElement("tr");
    row.setAttribute("class", "row");

    // Création des 6 colonnes
    col1 = document.createElement("td");
    col2 = document.createElement("td");
    col3 = document.createElement("td");
    col4 = document.createElement("td");
    col5 = document.createElement("td");
    col6 = document.createElement("td");

    // Contenu des colonnes de données
    col1.innerText = num;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    // Colonne 5 : case à cocher (sélection pour suppression)
    chkbox = document.createElement("input");
    chkbox.setAttribute("type", "checkbox");
    col5.append(chkbox);

    // Colonne 6 : bouton Edit
    var btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit";            // Remplir son texte
    btnEdit.onclick = function() {         // Lui associer un événement onclick
        editRow(btnEdit);                  // On lui passe le bouton lui-même en paramètre
    };                                     // afin de remonter au parent (parentNode)
    col6.append(btnEdit);

    // Classes CSS
    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");
    col6.setAttribute("class", "col_edit");

    row.append(col1);
    row.append(col2);
    row.append(col3);
    row.append(col4);
    row.append(col5);
    row.append(col6);

    table.append(row);
}

// Met à jour le résumé (nombre de lignes et total des points)
function update_summary(){
    document.getElementById("p2").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Totale point(s)= " + total_points;
}

// ------------------- INSERT (POST /api/persons) -------------------
function doNewData(){
    elt_nom    = document.getElementById("form_nom");
    elt_prenom = document.getElementById("form_prenom");
    elt_points = document.getElementById("form_points");

    nom    = elt_nom.value;
    prenom = elt_prenom.value;
    points = parseInt(elt_points.value);

    if (nom == "" || prenom == "" || Number.isNaN(points))
        alert("Formulaire incomplet !");
    else {
        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "api/persons");
        // Type de contenu envoyé : ici c'est un formulaire
        // (on aurait pu envoyer du JSON : application/json)
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Fonction anonyme exécutée quand la réponse arrive
        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                resp = JSON.parse(httpRequest.response);
                // L'id de la ligne créée est retourné par le serveur
                id = resp[0]["id"];
                // On insère la ligne dans le tableau avec son vrai id
                doInsert(id, nom, prenom, points);
                persons.push({id: id, nom: nom, prenom: prenom, points: points});
            }
        };

        // Données à envoyer (format formulaire)
        var data = "valNom=" + encodeURIComponent(nom)
                 + "&valPrenom=" + encodeURIComponent(prenom)
                 + "&valPoints=" + points;
        httpRequest.send(data);

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}

// ------------------- DELETE (DELETE /api/persons/<id>) -------------------
function deleteRow(){
    if (confirm("Vouloir-vous vraiment supprimer les lignes ?")) {
        table = document.getElementsByTagName("table")[0];
        rows = table.getElementsByClassName("row");
        let i = 0;
        while (i < rows.length) {
            // La case à cocher est dans la 5ème colonne (index 4)
            if (rows[i].childNodes[4].firstChild.checked) {
                total_points = total_points - parseInt(rows[i].childNodes[3].innerText);

                // Récupérer la valeur de la première colonne (id)
                id = parseInt(rows[i].firstChild.innerText);
                deletePerson(id);   // requête AJAX vers le serveur

                rows[i].remove();
                persons.splice(i, 1);
                i--;
                lignes--;
            }
            i++;
        }
        alert("Ligne(s) supprimée(s) avec succès !");
        update_summary();
    }
}

function deletePerson(id){
    // Requête AJAX DELETE
    httpRequest = new XMLHttpRequest();
    httpRequest.open('DELETE', '/api/persons/' + id);
    httpRequest.send();
}

// ------------------- Console Tableau -------------------
function consoleTableau(){
    // Affiche le tableau JS persons dans la console du navigateur
    console.table(persons);
}

// ------------------- EDIT (PUT /api/persons/<id>) -------------------
// Clic sur le bouton Edit d'une ligne : remplir et afficher le formulaire d'édition
function editRow(btnEdit){
    // Afficher le formulaire d'édition
    document.getElementById("form_edit_container").hidden = false;
    // Masquer le formulaire d'ajout
    document.getElementById("form_container").hidden = true;

    // Récupérer la ligne tr, en remontant les parents de btnEdit (td puis tr)
    tr = btnEdit.parentNode.parentNode;

    // Récupérer les colonnes en parcourant les childNodes
    td_id     = tr.childNodes[0];
    td_nom    = tr.childNodes[1];
    td_prenom = tr.childNodes[2];
    td_points = tr.childNodes[3];

    // Récupérer les champs du formulaire d'édition
    elt_id     = document.getElementById("form_edit_id");
    elt_nom    = document.getElementById("form_edit_nom");
    elt_prenom = document.getElementById("form_edit_prenom");
    elt_points = document.getElementById("form_edit_points");

    // Remplir le formulaire d'édition avec les valeurs des colonnes
    elt_id.value     = td_id.innerText;
    elt_nom.value    = td_nom.innerText;
    elt_prenom.value = td_prenom.innerText;
    elt_points.value = td_points.innerText;
}

// Bouton Annuler : revenir à l'état initial
function annulerEdit(){
    document.getElementById("form_edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
}

// Bouton Edit du formulaire : envoie la modification au serveur
function doEditData(){
    // Récupérer les champs du formulaire d'édition
    elt_id     = document.getElementById("form_edit_id");
    elt_nom    = document.getElementById("form_edit_nom");
    elt_prenom = document.getElementById("form_edit_prenom");
    elt_points = document.getElementById("form_edit_points");

    // Récupérer leur valeur
    id     = elt_id.value;
    nom    = elt_nom.value;
    prenom = elt_prenom.value;
    points = parseInt(elt_points.value);

    if (nom == "" || prenom == "" || Number.isNaN(points))
        alert("Formulaire incomplet !");
    else {
        // Si les champs sont bien remplis : requête PUT (AJAX)
        httpRequest = new XMLHttpRequest();
        httpRequest.open("PUT", "api/persons/" + id);
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Une fois la requête exécutée, on recharge les données (actualiser)
        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 200) {
                actualiser();
            }
        };

        var data = "valNom=" + encodeURIComponent(nom)
                 + "&valPrenom=" + encodeURIComponent(prenom)
                 + "&valPoints=" + points;
        httpRequest.send(data);

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";

        // Masquer à nouveau le formulaire d'édition, réafficher celui d'ajout
        document.getElementById("form_edit_container").hidden = true;
        document.getElementById("form_container").hidden = false;
    }
}

// Appel de init() au chargement
init();
