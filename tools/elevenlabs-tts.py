#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ProcureLab — générateur de voix studio Sira (ElevenLabs).

Génère les fichiers sira/<clé>-fr.mp3 et sira/<clé>-en.mp3 (9 démos × 2 langues)
à partir de tools/sira-manifest.json. app.js joue ces fichiers s'ils existent,
et retombe sinon sur la synthèse du navigateur — aucune rupture possible.

Usage :
  export ELEVENLABS_API_KEY="votre-cle"
  python3 tools/elevenlabs-tts.py                 # les 18 fichiers
  python3 tools/elevenlabs-tts.py --only blueprint --lang fr
  python3 tools/elevenlabs-tts.py --dry-run       # vérifie sans appeler l'API

Sécurité :
  - La clé ne sort jamais de votre machine (variable d'environnement).
  - Compte gratuit ElevenLabs : ~10 minutes de voix/mois — suffisant pour tester,
    plan Starter (~5 $/mois) pour tout générer.

Modèle : eleven_multilingual_v2 (une seule voix parle français et anglais).
Voix par défaut : Rachel (21m00Tcm4TlvDq8ikWAM) — chaleureuse, professionnelle.
Changez-la : --voice <id>, liste sur https://api.elevenlabs.io/v1/voices (GET).
"""

import argparse
import json
import os
import sys
import urllib.request
import urllib.error

API = "https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128"
DEFAULT_VOICE = "21m00Tcm4TlvDq8ikWAM"  # Rachel
MANIFEST = os.path.join(os.path.dirname(__file__), "sira-manifest.json")
OUTDIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sira")


def fail(msg):
    print("✗ " + msg)
    sys.exit(1)


def main():
    ap = argparse.ArgumentParser(description="Sira — voix studio ElevenLabs")
    ap.add_argument("--key", default="", help="clé API (ou variable ELEVENLABS_API_KEY)")
    ap.add_argument("--voice", default=DEFAULT_VOICE, help="id de voix ElevenLabs")
    ap.add_argument("--only", default="", help="générer une seule démo (clé interne)")
    ap.add_argument("--lang", default="", choices=["", "fr", "en"], help="une seule langue")
    ap.add_argument("--dry-run", action="store_true", help="lister sans appeler l'API")
    args = ap.parse_args()

    try:
        manifest = json.load(open(MANIFEST, encoding="utf-8"))
    except Exception as e:
        fail("manifest illisible : %s" % e)
    if not manifest:
        fail("manifest vide.")

    key = args.key or os.environ.get("ELEVENLABS_API_KEY", "")
    if not key and not args.dry_run:
        fail("clé manquante : --key ou variable d'environnement ELEVENLABS_API_KEY.")

    os.makedirs(OUTDIR, exist_ok=True)
    total_chars = 0
    for item in manifest:
        if args.only and item["key"] != args.only:
            continue
        for lang in ("fr", "en"):
            if args.lang and lang != args.lang:
                continue
            text = (item.get(lang) or "").strip()
            if not text:
                print("· %s-%s : texte absent, ignoré" % (item["key"], lang))
                continue
            dest = os.path.join(OUTDIR, "%s-%s.mp3" % (item["key"], lang))
            total_chars += len(text)
            if args.dry_run:
                print("· [dry-run] %s ← %d caractères" % (os.path.basename(dest), len(text)))
                continue
            body = json.dumps({
                "text": text,
                "model_id": "eleven_multilingual_v2",
                "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.25},
            }).encode("utf-8")
            req = urllib.request.Request(
                API.format(voice=args.voice), data=body, method="POST",
                headers={"xi-api-key": key, "Content-Type": "application/json"})
            try:
                with urllib.request.urlopen(req, timeout=120) as resp:
                    data = resp.read()
                if not data or len(data) < 1000:
                    fail("réponse anormale pour %s (%d octets)" % (dest, len(data)))
                open(dest, "wb").write(data)
                print("✓ %s (%d Ko)" % (os.path.basename(dest), len(data) // 1024))
            except urllib.error.HTTPError as e:
                detail = ""
                try:
                    detail = json.loads(e.read().decode()).get("detail", {}).get("message", "")
                except Exception:
                    pass
                fail("HTTP %s sur %s-%s %s" % (e.code, item["key"], lang, detail))
            except Exception as e:
                fail("%s-%s : %s" % (item["key"], lang, e))

    if args.dry_run:
        print("— %d caractères à synthétiser au total — rien n'a été appelé." % total_chars)


if __name__ == "__main__":
    main()
