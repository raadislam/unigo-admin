from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

component = Path("src/components/shared/country-flag.tsx")
if not component.is_file():
    raise SystemExit("Shared country flag component is missing.")

source = component.read_text(encoding="utf-8")
required = (
    "https://flagcdn.com/",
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

codes = ("AU", "AT", "BE", "AX", "MC", "GF", "GP", "MQ", "RE", "PM")
for code in codes:
    url = "https://flagcdn.com/" + code.lower() + ".svg"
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
    print("FLAG_ASSET_HTTP_200 " + code + " " + content_type)

print("Admin shared SVG flag component and all ten representative assets verified.")
