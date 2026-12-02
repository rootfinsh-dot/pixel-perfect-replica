import os
import base64
import urllib.request
import json

REPO = "rootfinsh-dot/pixel-perfect-replica"
BRANCH = "main"
TOKEN = os.environ.get("GITHUB_TOKEN", "")

if not TOKEN:
    print("Erreur: GITHUB_TOKEN n'est pas défini.")
    exit(1)

os.chdir("AI_FACTORY/pixel-perfect-replica")

files_to_push = []
for root, dirs, files in os.walk("."):
    if "node_modules" in dirs:
        dirs.remove("node_modules")
    if ".git" in dirs:
        dirs.remove(".git")
    for file in files:
        path = os.path.join(root, file)
        if path.startswith("./"):
            path = path[2:]
        files_to_push.append(path)

print(f"Total fichiers trouvés à synchroniser : {len(files_to_push)}")

for path in files_to_push:
    url = f"https://api.github.com/repos/{REPO}/contents/{path}"
    try:
        with open(path, "rb") as f:
            content = f.read()
    except Exception as e:
        print(f"Erreur lecture {path}: {e}")
        continue

    encoded = base64.b64encode(content).decode("utf-8")
    
    sha = None
    req = urllib.request.Request(url, headers={"Authorization": f"token {TOKEN}", "User-Agent": "Termux-Script"})
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode())
            sha = data.get("sha")
    except Exception:
        pass

    data = {
        "message": f"Sync {path} via Termux Python script",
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
            print(f"[OK] Pushed: {path}")
    except Exception as e:
        print(f"[ERREUR] {path}: {e}")

print("Synchronisation terminée !")
