# -*- coding: utf-8 -*-
# Exo5/6 : Gestion Persons en SPA (AJAX) + Service Web REST (CRUD)
from flask import Flask, request, jsonify, make_response, render_template
from flaskext.mysql import MySQL

app = Flask(__name__)

# Connecteur MySQL (comme dans le TP7)
mysql = MySQL()
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_PORT'] = 3306
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = 'azzedine'
app.config['MYSQL_DATABASE_DB'] = 'db_persons'
mysql.init_app(app)



# ----- Route / : retourne l'unique page de l'application (SPA) -----
@app.route('/')
def index():
    return render_template('index.html')


# ----- CONSULTATION : GET /api/persons -> 200 -----
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL SELECT
    cursor.execute("SELECT id, nom, prenom, points from PERSON")

    # Préparer le fichier JSON
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]

    cursor.close()

    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    # Envoi des données sous format JSON
    return make_response(jsonify(json_data), 200)


# ----- INSERTION : POST /api/persons -> 201 -----
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Récupération des données du formulaire
    nom    = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Récupérer le max ID
    cursor.execute("SELECT max(id) from PERSON")
    max_ID = cursor.fetchall()[0][0]
    new_ID = str(max_ID + 1)

    # Requête SQL INSERT
    req = "INSERT INTO person VALUES(" + new_ID + ", '" + nom + "', '" + prenom + "'," + points + ")"
    cursor.execute(req)
    # On confirme notre requête
    conn.commit()
    cursor.close()

    # On retourne l'ID de la personne créée
    json_data = [{'id': int(new_ID)}]
    return make_response(jsonify(json_data), 201)


# ----- MISE A JOUR : PUT /api/persons/<id> -> 200 -----
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    # Récupération des données du formulaire
    nom    = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL UPDATE
    cursor.execute("UPDATE person set "
                   ' nom="' + nom + '"'
                   ', prenom="' + prenom + '"'
                   ', points=' + points +
                   ' where id=' + id)
    # On confirme notre requête
    conn.commit()
    cursor.close()

    return make_response("Record updated", 200)


# ----- SUPPRESSION : DELETE /api/persons/<id> -> 204 -----
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL DELETE
    cursor.execute("DELETE FROM person where id=" + id)
    conn.commit()
    cursor.close()

    return make_response("Record deleted", 204)


if __name__ == '__main__':
    app.run(port=5000, debug=True)
