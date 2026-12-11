#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ProcureLab Connect — connecteur Odoo (open source, stdlib uniquement).

Pousse dans Odoo :
  - les bons de commande exportés par Flow   (JSON `purchase.order`)
  - les fournisseurs validés par Vault       (JSON `res.partner`)

Usage :
  python3 tools/odoo-connector.py \
      --host https://mon-instance.odoo.com --db ma-base \
      --user moi@entreprise.eu --key CLE_API \
      --po PL-PO-2026-0001.json

  python3 tools/odoo-connector.py ... --supplier fournisseur.json
  python3 tools/odoo-connector.py ... --dry-run   # valide sans écrire

Sécurité :
  - Créez la clé d'API dans Odoo > Préférences (Compte) > Clés d'API.
  - La clé ne sort jamais de votre machine : elle n'est lue que via --key
    ou la variable d'environnement ODOO_API_KEY. Ne la commitez JAMAIS.
  - Le script n'envoie les données qu'à l'hôte que vous indiquez.
"""

import argparse
import json
import os
import sys
import xmlrpc.client
from datetime import datetime, timedelta


def fail(msg):
    print("✗ " + msg)
    sys.exit(1)


def connect(args):
    common = xmlrpc.client.ServerProxy(args.host.rstrip("/") + "/xmlrpc/2/common", allow_none=True)
    try:
        common.version()
    except Exception as e:
        fail("Odoo injoignable sur %s (%s)" % (args.host, e))
    key = args.key or os.environ.get("ODOO_API_KEY", "")
    if not key:
        fail("Clé d'API manquante : --key ou variable d'environnement ODOO_API_KEY.")
    uid = common.authenticate(args.db, args.user, key, {})
    if not uid:
        fail("Authentification refusée : vérifiez --db, --user et la clé d'API.")
    models = xmlrpc.client.ServerProxy(args.host.rstrip("/") + "/xmlrpc/2/object", allow_none=True)
    print("✓ Connecté à Odoo %s (base « %s », utilisateur %s)" % (
        common.version().get("server_version", "?"), args.db, args.user))
    return uid, models, key


def find_or_create_partner(uid, models, db, key, name, dry=False):
    if dry:
        print("  · [dry-run] fournisseur à créer ou retrouver : %s" % name)
        return 0
    ids = models.execute_kw(db, uid, key, "res.partner", "search",
                            [[["name", "=", name]]], {"limit": 1})
    if ids:
        print("  · fournisseur trouvé dans Odoo : %s (id %s)" % (name, ids[0]))
        return ids[0]
    pid = models.execute_kw(db, uid, key, "res.partner", "create", [{"name": name}])
    print("  · fournisseur créé dans Odoo : %s (id %s)" % (name, pid))
    return pid


def find_or_create_product(uid, models, db, key, dry=False):
    """Produit service générique utilisé comme support des lignes de commande
    (Odoo 20 exige un produit lié sur chaque ligne)."""
    name = "ProcureLab — Service"
    ids = models.execute_kw(db, uid, key, "product.product", "search",
                            [[["name", "=", name]]], {"limit": 1})
    if ids:
        return ids[0]
    if dry:
        print("  · [dry-run] produit service à créer : %s" % name)
        return 0
    return models.execute_kw(db, uid, key, "product.product", "create", [{
        "name": name,
        "type": "service",
        "purchase_ok": True,
        "sale_ok": False,
        "list_price": 0,
        "standard_price": 0,
        "description": "Produit support créé par ProcureLab Connect — les vraies déscriptions sont sur chaque ligne de commande.",
    }])


def push_po(uid, models, db, key, po, dry=False):
    ref = po.get("ref") or ("PL-PO-" + datetime.utcnow().strftime("%Y%m%d%H%M%S"))
    supplier = po.get("supplier") or "Fournisseur ProcureLab"
    lines = po.get("lines") or []
    if not lines:
        fail("Le JSON ne contient aucune ligne de commande.")
    date = po.get("date") or datetime.utcnow().strftime("%Y-%m-%d")
    try:
        planned = (datetime.strptime(date, "%Y-%m-%d") + timedelta(days=7)).strftime("%Y-%m-%d")
    except ValueError:
        planned = (datetime.utcnow() + timedelta(days=7)).strftime("%Y-%m-%d")

    print("Bon de commande %s — %s — %d ligne(s)" % (ref, supplier, len(lines)))
    partner_id = find_or_create_partner(uid, models, db, key, supplier, dry)
    product_id = find_or_create_product(uid, models, db, key, dry)

    order_lines = [(0, 0, {
        "product_id": product_id,
        "name": ln.get("description") or "Ligne ProcureLab",
        "product_qty": float(ln.get("quantity") or 0),
        "price_unit": float(ln.get("unit_price_excl_vat") or 0),
        "date_planned": planned,
    }) for ln in lines]

    vals = {
        "partner_id": partner_id,
        "origin": ref,
        "date_order": date,
        "order_line": order_lines,
    }
    if dry:
        print("  · [dry-run] purchase.order validé, rien n'a été écrit dans Odoo.")
        return
    po_id = models.execute_kw(db, uid, key, "purchase.order", "create", [vals])
    print("✓ purchase.order créé dans Odoo (id %s, référence interne %s) — statut : brouillon." % (po_id, ref))
    print("  Vérifiez-le dans Odoo > Achats > Commandes, puis confirmez-le après contrôle.")


def push_supplier(uid, models, db, key, sup, dry=False):
    name = sup.get("name") or sup.get("fnom")
    if not name:
        fail("Le JSON fournisseur n'a pas de champ « name ».")
    vals = {"name": name, "supplier_rank": 1}
    for src, dst in (("country", "country_id"), ("email", "email"), ("phone", "phone"),
                     ("vat", "vat"), ("street", "street"), ("city", "city"), ("zip", "zip")):
        if sup.get(src):
            vals[dst] = sup[src]
    print("Fournisseur « %s » — %s" % (name, ", ".join(sorted(vals))))
    if dry:
        print("  · [dry-run] res.partner validé, rien n'a été écrit dans Odoo.")
        return
    pid = find_or_create_partner(uid, models, db, key, name)
    if pid:
        models.execute_kw(db, uid, key, "res.partner", "write", [[pid], vals])
        print("✓ res.partner mis à jour dans Odoo (id %s)." % pid)


def main():
    ap = argparse.ArgumentParser(description="ProcureLab Connect — connecteur Odoo")
    ap.add_argument("--host", required=True, help="URL de votre Odoo (https://...)")
    ap.add_argument("--db", required=True, help="nom de la base Odoo")
    ap.add_argument("--user", required=True, help="email utilisateur Odoo")
    ap.add_argument("--key", default="", help="clé d'API Odoo (ou variable ODOO_API_KEY)")
    ap.add_argument("--po", help="JSON de bon de commande exporté par Flow")
    ap.add_argument("--supplier", help="JSON fournisseur exporté par Vault")
    ap.add_argument("--dry-run", action="store_true", help="valide sans écrire dans Odoo")
    args = ap.parse_args()

    if not args.po and not args.supplier:
        fail("Indiquez --po fichier.json et/ou --supplier fichier.json.")

    payload = None
    path = args.po or args.supplier
    try:
        with open(path, encoding="utf-8") as fh:
            payload = json.load(fh)
    except Exception as e:
        fail("JSON illisible (%s) : %s" % (path, e))

    if args.dry_run:
        print("— Mode dry-run : validation du fichier, aucune écriture —")
        if args.po:
            push_po(None, None, None, None, payload, True)
        if args.supplier:
            push_supplier(None, None, None, None, payload, True)
        return

    uid, models, key = connect(args)
    if args.po:
        push_po(uid, models, args.db, key, payload)
    if args.supplier:
        push_supplier(uid, models, args.db, key, payload)


if __name__ == "__main__":
    main()
