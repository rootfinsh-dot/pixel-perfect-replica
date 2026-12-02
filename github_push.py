import os
import base64
import urllib.request
import json

# Configuration
REPO = "rootfinsh-dot/pixel-perfect-replica"
BRANCH = "main"
# Tu peux remplacer ceci par ton token GitHub ou le stocker dans une variable
TOKEN = os.environ.get("GITHUB_TOKEN", "")

def push_file(path, content):
    url = f"https://api.github.com/repos/{REPO}/contents/{path}"
    encoded = base64.b64encode(content).decode("utf-8")
    
    # Check if file exists to get sha
    sha = None
    req = urllib.request.Request(url, headers={"Authorization": f"token {TOKEN}", "User-Agent": "Termux-Script"})
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode())
            sha = data.get("sha")
    except Exception:
        pass

    data = {
        "message": f"Update {path} via Termux script",
        "content": encoded,
        "branch": BRANCH
    }
    if sha:
        data["sha"] = sha

    req = urllib.request.Request(
        url,
        data=json.dumps(data).encode("utf-8"),
        headers={
            "Authorization": f"token {TOKEN}",
            "User-Agent": "Termux-Script",
            "Content-Type": "application/json"
        },
        method="PUT"
    )
    try:
        with urllib.request.urlopen(req) as resp:
            print(f"Successfully pushed: {path}")
    except Exception as e:
        print(f"Failed to push {path}: {e}")

print("Script prêt. Définit ta variable GITHUB_TOKEN avant de lancer.")
