#!/usr/bin/env bash
# Attach www + apex to Worker drugintelusa, Always Use HTTPS, HSTS, purge cache,
# delete leftover Wix page rules. Never prints token values.
set -euo pipefail

: "${CLOUDFLARE_API_TOKEN:?CLOUDFLARE_API_TOKEN is required}"
: "${CLOUDFLARE_ACCOUNT_ID:?CLOUDFLARE_ACCOUNT_ID is required}"

API="https://api.cloudflare.com/client/v4"
ZONE_NAME="dharmaraj.net"
WORKER="drugintelusa"

cf() {
  curl -sS \
    -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
    -H "Content-Type: application/json" \
    "$@"
}

echo "Looking up zone ${ZONE_NAME}..."
zone_json="$(cf "${API}/zones?name=${ZONE_NAME}")"
ZONE_ID="$(python3 -c 'import json,sys; d=json.load(sys.stdin); r=d.get("result") or []; print(r[0]["id"] if r else "")' <<<"${zone_json}")"
export ZONE_ID
if [[ -z "${ZONE_ID}" ]]; then
  echo "::error::Zone ${ZONE_NAME} not found on this Cloudflare account. Put the zone on the same account as Worker ${WORKER}."
  python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("errors") or d.get("messages") or "no errors")' <<<"${zone_json}"
  exit 1
fi
echo "Zone ID ${ZONE_ID}"

echo "Always Use HTTPS..."
cf -X PATCH "${API}/zones/${ZONE_ID}/settings/always_use_https" --data '{"value":"on"}' \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); print("always_use_https", d.get("success"), (d.get("result") or {}).get("value"), d.get("errors"))'

echo "Automatic HTTPS rewrites..."
cf -X PATCH "${API}/zones/${ZONE_ID}/settings/automatic_https_rewrites" --data '{"value":"on"}' \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); print("automatic_https_rewrites", d.get("success"), (d.get("result") or {}).get("value"), d.get("errors"))' || true

echo "HSTS (includeSubDomains, 1 year)..."
cf -X PATCH "${API}/zones/${ZONE_ID}/settings/security_header" --data '{
  "value": {
    "strict_transport_security": {
      "enabled": true,
      "max_age": 31536000,
      "include_subdomains": true,
      "preload": false,
      "nosniff": true
    }
  }
}' | python3 -c 'import json,sys; d=json.load(sys.stdin); print("security_header", d.get("success"), d.get("errors"))'

attach_host() {
  local hostname="$1"
  echo "POST Worker custom domain ${hostname}..."
  resp="$(cf -X POST "${API}/accounts/${CLOUDFLARE_ACCOUNT_ID}/workers/domains" --data "$(python3 -c "import json,sys; print(json.dumps({'hostname': sys.argv[1], 'service': sys.argv[2], 'environment': 'production'}))" "${hostname}" "${WORKER}")")"
  python3 - <<'PY' <<<"${resp}"
import json, sys
d = json.load(sys.stdin)
err = d.get("errors") or []
blob = json.dumps(err).lower()
if d.get("success") or "already" in blob or "exist" in blob:
    print("workers_domain ok", (d.get("result") or {}).get("hostname"), err)
    raise SystemExit(0)
print("workers_domain failed", err)
raise SystemExit(1)
PY
}

attach_host "dharmaraj.net" || true
attach_host "www.dharmaraj.net" || true

echo "Page rules containing wixsite..."
cf "${API}/zones/${ZONE_ID}/pagerules" > /tmp/cf-pagerules.json
python3 - <<'PY'
import json, os, urllib.request
d = json.load(open("/tmp/cf-pagerules.json"))
token = os.environ["CLOUDFLARE_API_TOKEN"]
zone = os.environ["ZONE_ID"]
api = "https://api.cloudflare.com/client/v4"
for rule in d.get("result") or []:
    blob = json.dumps(rule).lower()
    rid = rule.get("id")
    if "wixsite" in blob or "wix.com" in blob or "squarespace" in blob:
        print("deleting page rule", rid)
        req = urllib.request.Request(
            f"{api}/zones/{zone}/pagerules/{rid}",
            method="DELETE",
            headers={"Authorization": f"Bearer {token}"},
        )
        with urllib.request.urlopen(req) as resp:
            print("deleted", resp.status)
    else:
        print("keep page rule", rid)
PY

echo "Rulesets (informational)..."
cf "${API}/zones/${ZONE_ID}/rulesets" \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); print("rulesets", [(r.get("id"), r.get("phase"), r.get("name")) for r in (d.get("result") or [])])' || true

echo "Purge everything..."
cf -X POST "${API}/zones/${ZONE_ID}/purge_cache" --data '{"purge_everything":true}' \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); print("purge", d.get("success"), d.get("errors"))'

echo "Zone harden done."
