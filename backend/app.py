from flask import Flask, jsonify
from flask_cors import CORS
import random

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return "AgentVault Security Node is Active. 🛡️"

@app.route('/api/hello', methods=['GET'])
def hello_world():
    return jsonify({
        "message": "Connected to Security Neural Net 🛡️",
        "status": "online"
    })

@app.route('/api/analyze', methods=['GET'])
def analyze_contract():
    # --- 1. SIMULATE REAL WEB3 ASSET ---
    nft_id = random.randint(1000, 9999)
    project_names = ["EtherGlitch", "CyberPunks", "NeoTokyo", "BasedApes", "DeFi Yield Pass"]
    asset_name = f"{random.choice(project_names)} #{nft_id}"
    
    # Generate visual
    image_url = f"https://robohash.org/{asset_name}.png?set=set2&size=400x400"

    # --- 2. GENERATE SECURITY DATA (The Real Problem Solving) ---
    # We simulate reading the Smart Contract code
    risks = []
    safety_score = 100
    
    # Simulation: Did the dev renounce ownership? (Good)
    is_renounced = random.choice([True, False])
    if not is_renounced:
        risks.append("⚠️ Ownership Not Renounced")
        safety_score -= 20

    # Simulation: Is liquidity locked? (Good)
    is_liquidity_locked = random.choice([True, True, False]) # Mostly true
    if not is_liquidity_locked:
        risks.append("🚨 Liquidity Unlocked (Rug Risk)")
        safety_score -= 50

    # Simulation: Is minting paused?
    mint_active = random.choice([True, False])
    if mint_active:
        risks.append("ℹ️ Minting Still Active")
        safety_score -= 5

    # If no risks, add a "Safe" tag
    if not risks:
        risks.append("✅ Contract Verified Safe")

    # --- 3. VALUATION LOGIC ---
    market_price = random.randint(50, 500)
    
    # The AI calculates "Real Value" based on SAFETY, not just looks
    estimated_value = market_price * (safety_score / 100) * random.uniform(0.9, 1.3)

    # --- 4. DECISION MATRIX ---
    decision = "REJECT"
    reason = f"Safety Score {safety_score}/100 is too low. High Rug Risk."

    if safety_score >= 80 and estimated_value > market_price:
        decision = "SNIPE" # Aggressive Buy
        profit = estimated_value - market_price
        reason = f"SAFE CONTRACT DETECTED. Undervalued by {profit:.0f} USDC. Executing Flash Loan."
    elif safety_score >= 80:
        decision = "WATCH"
        reason = "Contract is safe, but price is fair. Waiting for dip."

    return jsonify({
        "agent_id": "Sentinel_AI_v4",
        "target": {
            "name": asset_name,
            "image": image_url,
            "listed_price": market_price,
            "risk_factors": risks, # Renamed from 'traits'
            "safety_score": safety_score
        },
        "analysis": {
            "liquidity_depth": random.randint(10000, 500000),
            "holder_count": random.randint(500, 5000),
            "ai_valuation": round(estimated_value, 2)
        },
        "final_decision": decision,
        "reason": reason
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)