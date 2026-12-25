"""Fill a published release's date, sizes and hashes into the site.

    python scripts/fill-release.py

Reads the version from content/release.json and the numbers from the GitHub release
(names, sizes and digests only, so it adds nothing to the download counts). Then run
scripts/sync-mcp-from-release.py against the tag, and npm run build.
"""
import argparse
import datetime
import json
from pathlib import Path
import re
import subprocess

parser = argparse.ArgumentParser()
parser.add_argument("--rehearse", metavar="VERSION", help="Use another release's numbers to try the script. Do not commit the result.")
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
path = root / "content/release.json"
release = json.loads(path.read_text(encoding="utf-8"))
version, source = release["version"], args.rehearse or release["version"]
published = json.loads(subprocess.check_output(
    ["gh", "release", "view", f"v{source}", "--repo", "ryanbiddy/uoink", "--json", "assets,publishedAt,isDraft"], text=True, encoding="utf-8"))
if published["isDraft"]:
    raise SystemExit(f"v{source} is still a draft.")
assets = {item["name"]: item for item in published["assets"]}
names = {"exe": f"Uoink-Setup-{source}.exe", "mcpb": f"uoink-{source}.mcpb",
         "dmg": f"Uoink-{source}-macos-arm64.dmg", "macMcpb": f"uoink-{source}-macos.mcpb"}
downloads = {}
for key, name in names.items():
    digest = assets[name]["digest"].removeprefix("sha256:")
    assert re.fullmatch(r"[0-9a-f]{64}", digest), name
    downloads[key] = {"bytes": assets[name]["size"], "sha256": digest}
day = datetime.date.today().isoformat() if args.rehearse else published["publishedAt"][:10]
release.update(publishedOn=day, mcpSourceRef=f"v{version}", downloads=downloads,
               installerSizeBytes=downloads["exe"]["bytes"], macDmgSizeBytes=downloads["dmg"]["bytes"])
path.write_text(json.dumps(release, indent=2) + "\n", encoding="utf-8", newline="\n")

size = lambda key: f"{downloads[key]['bytes']:,}"
values = {
    "__RELEASE_DATE__": day, "__EXE_MB__": str(round(downloads["exe"]["bytes"] / 1_000_000)),
    "__EXE_SIZE__": size("exe"), "__EXE_SHA__": downloads["exe"]["sha256"],
    "__MCPB_SIZE__": size("mcpb"), "__MCPB_SHA__": downloads["mcpb"]["sha256"],
    "DMG_BYTES_TBD": size("dmg"), "__DMG_SHA__": downloads["dmg"]["sha256"],
    "__MACMCPB_SIZE__": size("macMcpb"), "__MAC_MCPB_SHA__": downloads["macMcpb"]["sha256"],
}
for name in ("public/llms.txt", "public/llms-full.txt"):
    text = (root / name).read_bytes().decode("utf-8")
    for key, value in values.items():
        text = text.replace(key, value)
    (root / name).write_bytes(text.encode("utf-8"))
print(f"Filled {version} from the v{source} release, published {day}.")
