from flask import Flask, request, jsonify
from flask_cors import CORS
import math

app = Flask(__name__)
CORS(app)

# ---- Safe evaluation context ----
# Start with public names from math
safe = {k: getattr(math, k) for k in dir(math) if not k.startswith("_")}

# Common builtins we explicitly allow
safe["abs"] = abs
safe["round"] = round

# Degree-based trig (stateless — use sind/cosd/tand in expressions)
def sind(x): return math.sin(math.radians(x))
def cosd(x): return math.cos(math.radians(x))
def tand(x): return math.tan(math.radians(x))

# Inverse trig returning DEGREES (for usability)
def asind(x): return math.degrees(math.asin(x))
def acosd(x): return math.degrees(math.acos(x))
def atand(x): return math.degrees(math.atan(x))

# Power alias to match frontend use
def pow2(a, b): return a ** b

# Register helpers
safe.update({
    "sind": sind, "cosd": cosd, "tand": tand,
    "asind": asind, "acosd": acosd, "atand": atand,
    "pow": pow2,  # override math.pow to return Python ** semantics (handles ints nicely)
    "pi": math.pi, "e": math.e
})

@app.route("/calculate", methods=["POST"])
def calculate():
    """
    Expected JSON:
      {
        "expression": "sin( ... ) + 2^3",
        "mode": "deg" | "rad"   # optional; front-end encodes functions accordingly
      }
    Frontend already converts ^ -> ** and inserts sind/cosd/tand when in degree mode.
    """
    data = request.get_json(silent=True) or {}
    expr = (data.get("expression") or "").strip()

    # Optional: auto-close parentheses for UX
    open_paren = expr.count("(")
    close_paren = expr.count(")")
    if close_paren < open_paren:
        expr += ")" * (open_paren - close_paren)

    try:
        # Evaluate in a locked-down environment
        result = eval(expr, {"__builtins__": {}}, safe)
        # Normalize floats that are "integer-ish"
        if isinstance(result, float):
            if abs(result - round(result)) < 1e-12:
                result = int(round(result))
        return jsonify({"result": result})
    except Exception as e:
        return jsonify({"error": "Math Error", "detail": str(e)}), 400

if __name__ == "__main__":
    app.run(debug=True)
