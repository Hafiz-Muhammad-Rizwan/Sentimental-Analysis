from flask import Flask, request, jsonify
from flask_cors import CORS
import re
import requests
import torch
import torch.nn.functional as F
from transformers import RobertaTokenizer, RobertaForSequenceClassification
import os
from collections import Counter

app = Flask(__name__)
CORS(app)

# === CONFIG ===
RAINFOREST_API_KEY = "CEEB80DA6D824E25841D7FAACAB41F4B"
SERPAPI_KEY = "e5369d32a7d4be4e71414792a9d2ce236fa0449a0069e9973e23bf6d4ebda585"
MODEL_PATH = "../sentiment_roberta_model"

STOP_WORDS = set([
    'the', 'a', 'an', 'and', 'or', 'but', 'to', 'in', 'of', 'for', 'with', 'on', 'at', 'by', 'from', 'up',
    'about', 'into', 'over', 'after', 'this', 'that', 'is', 'it', 'was', 'be', 'as', 'are', 'have', 'has',
    'had', 'do', 'does', 'did', 'i', 'you', 'he', 'she', 'we', 'they', 'my', 'your', 'his', 'her', 'our', 'their'
])

# Load model once at startup
model = None
tokenizer = None
device = None

def load_model():
    global model, tokenizer, device
    if model is None:
        tokenizer = RobertaTokenizer.from_pretrained(MODEL_PATH)
        model = RobertaForSequenceClassification.from_pretrained(MODEL_PATH)
        model.eval()
        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        model.to(device)
    return model, tokenizer, device

# === Extract ASIN ===
def extract_asin(url):
    patterns = [
        r"/dp/([A-Z0-9]{8,12})",
        r"/gp/product/([A-Z0-9]{8,12})"
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    raise ValueError("Could not extract ASIN from URL")

# === Extract Walmart Product ID ===
def extract_walmart_product_id(url):
    patterns = [
        r"/ip/[^/]+/(\d+)",
        r"/reviews/product/(\d+)",
        r"product_id[=\/](\d+)"
    ]
    for p in patterns:
        m = re.search(p, url)
        if m:
            return m.group(1)
    raise ValueError("Could not extract Walmart product_id from URL")

# === Fetch Amazon Data ===
def get_product_data(asin):
    params = {
        "api_key": RAINFOREST_API_KEY,
        "type": "product",
        "amazon_domain": "amazon.com",
        "asin": asin
    }
    try:
        response = requests.get("https://api.rainforestapi.com/request", params=params, timeout=30)
        data = response.json()

        if response.status_code != 200:
            return None, [], f"API Error {response.status_code}"

        product = data.get("product", {})
        top_reviews = product.get("top_reviews", [])
        
        reviews = [
            {
                "title": r.get("title", ""),
                "body": r.get("body", ""),
                "rating": r.get("rating"),
                "verified": r.get("verified_purchase", False)
            }
            for r in top_reviews
        ]
        return product, reviews, None

    except Exception as e:
        return None, [], str(e)

# === Fetch Walmart Reviews ===
def get_walmart_reviews(product_id):
    params = {
        "engine": "walmart_product_reviews",
        "product_id": product_id,
        "api_key": SERPAPI_KEY,
        "page": "1",
        "sort": "relevancy"
    }
    try:
        resp = requests.get("https://serpapi.com/search.json", params=params, timeout=30)
        data = resp.json()

        if resp.status_code != 200 or "error" in data:
            return [], {}, f"SerpApi error: {data.get('error', 'unknown')}"

        product = data.get("product", {})
        product_info = {
            "title": product.get("name", "Unknown Walmart Product"),
            "average_rating": data.get("overall_rating"),
            "total_ratings": data.get("total_count")
        }

        all_reviews = []
        top_pos = data.get("top_positive")
        if top_pos:
            all_reviews.append({
                "title": top_pos.get("title", ""),
                "body": top_pos.get("text", ""),
                "rating": top_pos.get("rating"),
                "verified": "VerifiedPurchaser" in top_pos.get("customer_type", [])
            })

        top_neg = data.get("top_negative")
        if top_neg:
            all_reviews.append({
                "title": top_neg.get("title", ""),
                "body": top_neg.get("text", ""),
                "rating": top_neg.get("rating"),
                "verified": "VerifiedPurchaser" in top_neg.get("customer_type", [])
            })

        for r in data.get("reviews", []):
            all_reviews.append({
                "title": r.get("title", ""),
                "body": r.get("text", ""),
                "rating": r.get("rating"),
                "verified": "VerifiedPurchaser" in r.get("customer_type", [])
            })

        return all_reviews, product_info, None

    except Exception as e:
        return [], {}, str(e)

# === Predict Sentiment ===
def predict_sentiment(reviews, model, tokenizer, device):
    predictions = []
    texts = [f"{r['title']} {r['body']}".strip() for r in reviews]

    for text in texts:
        if not text.strip():
            predictions.append("neutral")
            continue

        inputs = tokenizer(
            text,
            truncation=True,
            padding="max_length",
            max_length=512,
            return_tensors="pt"
        ).to(device)

        with torch.no_grad():
            outputs = model(**inputs)
            probs = F.softmax(outputs.logits, dim=-1)
            pred_label = torch.argmax(probs, dim=-1).item()

        sentiment = {0: "negative", 1: "neutral", 2: "positive"}[pred_label]
        predictions.append(sentiment)

    return predictions

# === Get Common Words ===
def get_common_words(reviews):
    all_text = ' '.join([r['body'] for r in reviews]).lower()
    words = re.findall(r'\w+', all_text)
    filtered_words = [w for w in words if w not in STOP_WORDS and len(w) > 2]
    common = Counter(filtered_words).most_common(15)
    return [{"word": word, "count": count} for word, count in common]

# === API ENDPOINTS ===

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "gpu": torch.cuda.is_available()})

@app.route('/api/analyze', methods=['POST'])
def analyze():
    try:
        data = request.json
        url = data.get('url', '')
        
        if not url:
            return jsonify({"error": "URL is required"}), 400
        
        is_amazon = "amazon.com" in url.lower()
        is_walmart = "walmart.com" in url.lower()
        
        if not (is_amazon or is_walmart):
            return jsonify({"error": "Unsupported URL. Only Amazon or Walmart URLs are supported."}), 400
        
        # Extract product ID
        try:
            if is_amazon:
                product_id = extract_asin(url)
                platform = "amazon"
            else:
                product_id = extract_walmart_product_id(url)
                platform = "walmart"
        except Exception as e:
            return jsonify({"error": str(e)}), 400
        
        # Fetch product data
        if platform == "amazon":
            product, reviews, error = get_product_data(product_id)
            if error:
                return jsonify({"error": error}), 500
            product_info = {
                "title": product.get("title", "Unknown") if product else "Unknown",
                "image": product.get("main_image", {}).get("link", "") if product else "",
                "rating": product.get("rating", "N/A") if product else "N/A",
                "total_ratings": product.get("ratings_total", "N/A") if product else "N/A",
                "price": product.get("buybox_winner", {}).get("price", {}).get("value", "N/A") if product else "N/A"
            }
        else:
            reviews, prod_info, error = get_walmart_reviews(product_id)
            if error:
                return jsonify({"error": error}), 500
            product_info = {
                "title": prod_info.get("title", "Unknown Walmart Product"),
                "image": "",
                "rating": prod_info.get("average_rating", "N/A"),
                "total_ratings": prod_info.get("total_ratings", "N/A"),
                "price": "N/A"
            }
        
        if not reviews:
            return jsonify({"error": "No reviews found"}), 404
        
        # Load model and predict
        model, tokenizer, device = load_model()
        sentiments = predict_sentiment(reviews, model, tokenizer, device)
        
        # Merge neutral into positive
        merged_sentiments = ["positive" if s == "neutral" else s for s in sentiments]
        
        # Calculate metrics
        counts = Counter(merged_sentiments)
        total = len(merged_sentiments)
        pos = counts["positive"]
        neg = counts["negative"]
        pos_pct = pos / total * 100 if total > 0 else 0
        neg_pct = neg / total * 100 if total > 0 else 0
        
        # Acceptance score
        acceptance = (pos_pct - neg_pct + 100) / 2
        
        # Common words
        common_words = get_common_words(reviews)
        
        # Reviews with sentiments
        reviews_with_sentiment = [
            {
                **review,
                "sentiment": sentiment
            }
            for review, sentiment in zip(reviews, merged_sentiments)
        ]
        
        return jsonify({
            "platform": platform,
            "product_id": product_id,
            "product_info": product_info,
            "total_reviews": total,
            "sentiments": {
                "positive": pos,
                "negative": neg
            },
            "percentages": {
                "positive": round(pos_pct, 1),
                "negative": round(neg_pct, 1)
            },
            "acceptance_score": round(acceptance, 1),
            "common_words": common_words,
            "reviews": reviews_with_sentiment
        })
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Loading model...")
    load_model()
    print("Model loaded successfully!")
    app.run(debug=True, host='0.0.0.0', port=5000)
