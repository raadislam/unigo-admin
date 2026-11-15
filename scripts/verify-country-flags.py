import json
import os
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

FLAG_FALLBACK_SOURCES = {
    "ac": "https://upload.wikimedia.org/wikipedia/commons/6/65/Flag_of_Ascension_Island.svg",
    "ta": "https://upload.wikimedia.org/wikipedia/commons/8/89/Flag_of_Tristan_da_Cunha.svg",
}


def flag_asset_url(code):
    normalized = str(code or "").strip().lower()
    return FLAG_FALLBACK_SOURCES.get(normalized, "https://flagcdn.com/" + normalized + ".svg")


component = Path("src/components/shared/country-flag.tsx")
if not component.is_file():
    raise SystemExit("Shared country flag component is missing.")

source = component.read_text(encoding="utf-8")
required = (
    "https://flagcdn.com/",
    "FLAG_FALLBACK_SOURCES",
    "https://upload.wikimedia.org/wikipedia/commons/6/65/Flag_of_Ascension_Island.svg",
    "https://upload.wikimedia.org/wikipedia/commons/8/89/Flag_of_Tristan_da_Cunha.svg",
    'code + ".svg"',
    'alt={name + " flag"}',
    'loading="lazy"',
    'decoding="async"',
    "object-contain",
    "onError",
    "flag unavailable",
    "Globe2",
)
for marker in required:
    if marker not in source:
        raise SystemExit("Country flag component is missing required behavior: " + marker)

for path in Path("src").rglob("*"):
    if path.suffix not in {".ts", ".tsx", ".js", ".jsx"}:
        continue
    content = path.read_text(encoding="utf-8", errors="replace")
    if path != component and "flagcdn.com/" in content:
        raise SystemExit("Duplicate flag asset implementation outside shared component: " + str(path))
    if "flag_emoji" in content or "fromCodePoint" in content or "String.fromCharCode" in content:
        raise SystemExit("Emoji or generated flag implementation remains: " + str(path))
    if any(0x1F1E6 <= ord(char) <= 0x1F1FF for char in content):
        raise SystemExit("Regional-indicator flag characters remain: " + str(path))

usage_files = (
    "src/app/(protected)/dashboard/page.tsx",
    "src/app/(protected)/countries/page.tsx",
    "src/app/(protected)/visa-requirements/page.tsx",
    "src/app/(protected)/visa-requirements/detail/page.tsx",
)
for name in usage_files:
    text = Path(name).read_text(encoding="utf-8")
    if 'from "@/components/shared/country-flag"' not in text:
        raise SystemExit("Shared SVG country flag component is not used in " + name)

api_base = os.environ.get("NEXT_PUBLIC_PUBLIC_API_URL", "https://api.unigo-bd.com/api").strip().rstrip("/")
if not api_base:
    raise SystemExit("Public visa API URL is required to verify every published Bangladesh tourism flag.")
if not api_base.endswith("/api"):
    api_base += "/api"
endpoint = api_base + "/visa-requirements?" + urlencode({"passport": "BGD", "purpose": "tourism"})
request = Request(endpoint, headers={"User-Agent": "UniGo-Admin-Published-Flag-Check/1.0", "Accept": "application/json"})
try:
    with urlopen(request, timeout=45) as response:
        payload = json.loads(response.read().decode("utf-8"))
        if response.status != 200:
            raise SystemExit("Public visa API returned HTTP " + str(response.status))
except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as error:
    raise SystemExit("Unable to retrieve published country codes from the public visa API: " + str(error)) from error

records = payload.get("data")
if payload.get("success") is not True or not isinstance(records, list):
    raise SystemExit("Public visa API response does not contain a successful country requirement list.")
expected_total = (payload.get("meta") or {}).get("total")
if expected_total != len(records):
    raise SystemExit("Public visa API list is incomplete: meta.total does not match returned records.")

dynamic_codes = set()
for record in records:
    country = record.get("country") or {}
    code = str(country.get("iso2") or "").strip().upper()
    if record.get("passport_nationality_iso3") != "BGD" or record.get("travel_purpose") != "tourism":
        raise SystemExit("Public visa API returned a record outside the Bangladesh tourism scope.")
    if record.get("verification_status") != "verified" or record.get("is_published") is not True:
        raise SystemExit("Public visa API returned an unverified or unpublished country record.")
    if len(code) != 2 or not code.isalpha():
        raise SystemExit("Published country record has a missing or invalid ISO-2 code.")
    sources = record.get("sources") or []
    if not any(source.get("source_type") == "official" and source.get("is_primary") is True and str(source.get("source_url") or "").startswith("https://") for source in sources):
        raise SystemExit("Published country record has no primary official HTTPS source: " + code)
    dynamic_codes.add(code)

codes = sorted(dynamic_codes | {"AU", "AT", "BE", "AX", "MC", "GF", "GP", "MQ", "RE", "PM", "AC", "TA"})
print("PUBLISHED_BGD_TOURISM_COUNTRY_CODES", len(dynamic_codes))
for code in codes:
    url = flag_asset_url(code)
    request = Request(url, headers={"User-Agent": "UniGo-Admin-Flag-Check/1.0", "Accept": "image/svg+xml"})
    try:
        with urlopen(request, timeout=30) as response:
            body = response.read()
            status = response.status
            content_type = response.headers.get_content_type()
    except (HTTPError, URLError, TimeoutError) as error:
        raise SystemExit("Flag asset failed for " + code + ": " + str(error)) from error
    if status != 200 or not body or b"<svg" not in body[:4096] or content_type not in {"image/svg+xml", "application/xml", "text/xml"}:
        raise SystemExit("Flag asset failed for " + code + ": HTTP " + str(status) + ", content type " + content_type)
    print("FLAG_ASSET_HTTP_200 " + code + " " + url.split("/")[2] + " " + content_type)

print("Admin shared SVG flag component, all published Bangladesh tourism flags and exceptional territory fallback assets verified.")
