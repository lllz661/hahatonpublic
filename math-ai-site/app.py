import os
import json
import numpy as np
import sympy as sp
from dotenv import load_dotenv
from flask import Flask, render_template, request, jsonify
from openai import OpenAI
from models import Formula, db

load_dotenv()
app = Flask(__name__)
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///math.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db.init_app(app)

with app.app_context():
    db.create_all()
    if Formula.query.count() == 0:
        with open("formulas.json", "r", encoding="utf-8") as f:
            formulas = json.load(f)
        db.session.add_all([Formula(**f) for f in formulas])
        db.session.commit()

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/theory")
def theory():
    formulas = Formula.query.all()
    return render_template("theory.html", formulas=formulas)

@app.route("/problems")
def problems():
    return render_template("problems.html")

@app.route("/tutor")
def tutor():
    return render_template("tutor.html")

@app.route("/graphs")
def graphs():
    return render_template("graphs.html")

@app.route("/api/generate", methods=["POST"])
def generate():
    data = request.get_json()
    prompt = data.get("prompt", "Сгенерируй задачу по алгебре и реши её.")
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}]
    )
    return jsonify({"text": response.choices[0].message.content})

@app.route("/api/graph", methods=["POST"])
@app.route("/api/graph", methods=["POST"])
def api_graph():
    data = request.get_json()
    expr_str = data.get("expression", "")

    try:
        x = sp.symbols("x")
        allowed = {
            "sin": sp.sin, "cos": sp.cos, "tan": sp.tan,
            "exp": sp.exp, "log": sp.log, "sqrt": sp.sqrt
        }

        expressions = [expr.strip() for expr in expr_str.replace(",", ";").split(";") if expr.strip()]
        X = np.linspace(-10, 10, 400)
        results = []

        for expr_text in expressions:
            try:
                expr = sp.sympify(expr_text, locals=allowed)
                f = sp.lambdify(x, expr, "numpy")
                Y = f(X)

                # Remove complex and infinite values
                Y = np.array(Y, dtype=np.complex128)
                Y = np.where(np.isfinite(Y.real), Y.real, np.nan)

                results.append({
                    "expression": expr_text,
                    "y": Y.tolist()
                })
            except Exception as e:
                results.append({
                    "expression": expr_text,
                    "error": str(e)
                })

        return jsonify({"x": X.tolist(), "functions": results})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


if __name__ == "__main__":
    app.run(debug=True)
