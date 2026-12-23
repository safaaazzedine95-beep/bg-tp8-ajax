import json
from flask import Flask, render_template

app = Flask(__name__)
PERSONS = [ ... ]   # même liste qu'à l'Exo 1

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/getData')
def doGetData():
    # json.dumps transforme la liste de dictionnaires en texte JSON
    return json.dumps(PERSONS)