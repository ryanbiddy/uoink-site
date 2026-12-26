"""Read release Python ASTs without importing or executing product code."""
import argparse
import ast
import datetime
import json
from pathlib import Path
import re
import subprocess

parser = argparse.ArgumentParser()
parser.add_argument("checkout", type=Path)
parser.add_argument("--ref", help="Product Git ref to read (defaults to content/release.json).")
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
release = json.loads((root / "content/release.json").read_text(encoding="utf-8"))
version = release["version"]
ref = args.ref or release["mcpSourceRef"]
checkout = args.checkout.resolve()
git = ["git", "-c", f"safe.directory={checkout.as_posix()}", "-C", str(checkout)]
# rev-parse peels annotated tags (git show would print the tag header too).
commit = subprocess.check_output(git + ["rev-parse", "--verify", f"{ref}^{{commit}}"],
                                 text=True, encoding="utf-8").strip()

def source(path):
    return subprocess.check_output(git + ["show", f"{commit}:{path}"],
                                   text=True, encoding="utf-8-sig")

tree = ast.parse(source("uoink_mcp_tools.py"))
constants = {}

def literal(node):
    if isinstance(node, ast.Name):
        return constants[node.id]
    if isinstance(node, ast.Subscript):
        return literal(node.value)[literal(node.slice)]
    if isinstance(node, ast.Dict):
        result = {}
        for key, value in zip(node.keys, node.values):
            if key is None:  # Python encodes **shared_properties with a missing key.
                properties = literal(value)
                if not isinstance(properties, dict):
                    raise ValueError("Expected a schema mapping for ** expansion")
                result.update(properties)
            else:
                result[literal(key)] = literal(value)
        return result
    if isinstance(node, (ast.List, ast.Tuple)):
        return [literal(item) for item in node.elts]
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "_library_schema":
        return {"$schema": constants["LIBRARY_JSON_SCHEMA_DIALECT"], "$defs": constants["_LIBRARY_DEFS"], **literal(node.args[0])}
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "_tool_schema":
        return {"$schema": constants["JSON_SCHEMA_DIALECT"], **literal(node.args[0])}
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "_sources_tool_schema":
        return constants["TOOL_SCHEMAS"][literal(node.args[0])]
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "_schema":
        value = {"type": "object", "properties": literal(node.args[0]), "additionalProperties": False}
        value["required"] = literal(node.args[1]) if len(node.args) > 1 else []
        return value
    return ast.literal_eval(node)

# Research schemas in 3.14.0 reference patterns imported from research.py.
# Read only those named constants, without importing or executing the module.
for node in tree.body:
    if isinstance(node, ast.ImportFrom) and node.module == "research":
        imported = {alias.name: alias.asname or alias.name for alias in node.names}
        for definition in ast.parse(source("research.py")).body:
            if isinstance(definition, ast.Assign) and isinstance(definition.targets[0], ast.Name):
                name = definition.targets[0].id
                if name in imported:
                    constants[imported[name]] = literal(definition.value)

def apply_description_suffix(loop):
    # The registry appends a shared line to several saved-search tools.
    # Accept only the literal names and string in DESCRIPTIONS[key] += "...".
    if not isinstance(loop.target, ast.Name) or len(loop.body) != 1 or loop.orelse:
        return
    change = loop.body[0]
    if not (isinstance(change, ast.AugAssign) and isinstance(change.op, ast.Add)
            and isinstance(change.target, ast.Subscript)
            and isinstance(change.target.value, ast.Name) and change.target.value.id == "DESCRIPTIONS"
            and isinstance(change.target.slice, ast.Name) and change.target.slice.id == loop.target.id):
        return
    keys, suffix = ast.literal_eval(loop.iter), ast.literal_eval(change.value)
    assert isinstance(keys, (tuple, list)) and isinstance(suffix, str)
    for key in keys:
        constants["DESCRIPTIONS"][key] += suffix


registry = None
source_tree = ast.parse(source("source_subscriptions.py"))
for node in [*source_tree.body, *tree.body]:
    if isinstance(node, ast.For):
        apply_description_suffix(node)
    elif isinstance(node, (ast.Assign, ast.AnnAssign)):
        target = node.targets[0] if isinstance(node, ast.Assign) else node.target
        if not isinstance(target, ast.Name):
            continue
        if target.id == "TOOL_REGISTRY":
            registry = node.value
        else:
            try:
                constants[target.id] = literal(node.value)
            except (ValueError, KeyError, TypeError):
                pass
assert isinstance(registry, ast.Dict)
tools = []
for key, spec in zip(registry.keys, registry.values):
    fields = {kw.arg: kw.value for kw in spec.keywords}
    name = literal(fields["name"])
    assert name == literal(key)
    tools.append({"name": name, "description": literal(fields["description"]),
                  "inputSchema": literal(fields["input_schema"])})
assert len({tool["name"] for tool in tools}) == len(tools)

stdio_tree = ast.parse(source("uoink_mcp.py"))
stdio = []
for node in ast.walk(stdio_tree):
    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
        for dec in node.decorator_list:
            if (isinstance(dec, ast.Call) and isinstance(dec.func, ast.Attribute)
                    and isinstance(dec.func.value, ast.Name) and dec.func.value.id == "mcp"
                    and dec.func.attr == "tool"):
                names = [kw.value for kw in dec.keywords if kw.arg == "name"]
                stdio.append(ast.literal_eval(names[0]) if names else node.name)
if not stdio:
    # 3.9.2 publishes the shared registry, keeping the old core names first.
    # Check the AST contract rather than importing the product and its backend.
    inventory = next(node for node in tree.body
                     if isinstance(node, ast.FunctionDef) and node.name == "stdio_tool_names")
    expected = ast.parse("CORE_STDIO_TOOLS + tuple(name for name in TOOL_REGISTRY if name not in CORE_STDIO_TOOLS)", mode="eval").body
    assert ast.dump(inventory.body[-1].value) == ast.dump(expected)
    selector = next(node for node in stdio_tree.body
                    if isinstance(node, ast.FunctionDef) and node.name == "_selected_toolset")
    assert any(isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute)
               and ast.unparse(node.func) == "os.environ.get"
               and [literal(arg) for arg in node.args] == ["UOINK_MCP_TOOLSET", "full"]
               for node in ast.walk(selector))
    publisher = next(node for node in ast.walk(stdio_tree)
                     if isinstance(node, ast.AsyncFunctionDef) and node.name == "list_tools")
    assert any(isinstance(node, ast.Call)
               and ast.unparse(node) == "uoink_mcp_tools.stdio_tool_names(STDIO_TOOLSET)"
               for node in ast.walk(publisher))
    core = constants["CORE_STDIO_TOOLS"]
    assert len(core) == len(set(core)) and set(core) <= {tool["name"] for tool in tools}
    stdio = core + [tool["name"] for tool in tools if tool["name"] not in core]
assert len(stdio) == len(set(stdio)) > 0
assert set(stdio) <= {tool["name"] for tool in tools}
# The frozen client view documents fields and flattens variants. Only compare
# names, order and descriptions here. Keep exact registry validation schemas.
if tuple(map(int, version.split(".")[:2])) >= (3, 21):
    advertised = json.loads(source("tests/fixtures/mcp_wire/sdk1.json"))["tools"]
    descriptions = {tool["name"]: tool["description"] for tool in tools}
    assert [(tool["name"], tool["description"]) for tool in advertised] == [
        (name, descriptions[name]) for name in stdio
    ], "Released tool names, order or descriptions differ from the stdio fixture"
# The product text promises an X author's earlier posts. By default one link saves one
# post, so the site's copy says that. Runs after the fixture check above, which compares
# the product's own words. Schemas are never changed. Drop a line once the app's text is fixed.
X_WORDING = {
    "Capture an X post and its author's earlier chain as a local text corpus item.": "Save an X post as local text. By default one link saves one post.",
    "uoink_x for X post chains": "uoink_x for X posts",
    "uoink_x for post chains": "uoink_x for X posts",
}
for tool in tools:
    for old, new in X_WORDING.items():
        tool["description"] = tool["description"].replace(old, new)

bundle = json.loads(source(".mcpb/manifest.json"))
bundle_mode = bundle["server"]["mcp_config"].get("env", {}).get("UOINK_MCP_TOOLSET", "full")
bundle_names = [tool["name"] for tool in bundle["tools"]]
if bundle_mode == "core":
    assert bundle_names == list(constants["CORE_STDIO_TOOLS"])
else:
    assert bundle_mode == "full" and sorted(bundle_names) == sorted(stdio)

release["stdioToolCount"] = len(stdio)
release["httpToolCount"] = len(tools)
(root / "content/release.json").write_text(json.dumps(release, indent=2) + "\n", encoding="utf-8")

# The product text promises the earlier thread, which needs two switches that are off by default.
SITE_SUMMARY = {"uoink_x": "Save an X post as local text. With thread lookup turned on, it can include more posts by the same author."}

def summary(description):
    text = re.sub(r"^v\d+(?:\.\d+)?(?:\s+[A-Z]\d)?(?:\s+[^:]+)?:\s*", "", description)
    text = re.sub(r"^v\d+(?:\.\d+)?\s+[A-Z]\d\s+", "", text)
    sentences = re.split(r"(?<=[.!?])\s+(?=[A-Z])", text)
    return " ".join(sentences[:2] if len(sentences[0]) < 35 else sentences[:1])

today = datetime.date.today().isoformat()
rows = [[tool["name"], SITE_SUMMARY.get(tool["name"]) or summary(tool["description"])] for tool in tools]
output = f"""// Generated for Uoink {version} from ryanbiddy/uoink {ref} on {today}.
// Source commit: {commit}
// HTTP: TOOL_REGISTRY; stdio: registry inventory (3.9.2+) or @mcp.tool decorators.
// Regenerate with: python scripts/sync-mcp-from-release.py <product-checkout> [--ref <git-ref>]

import release from "../../content/release.json";

export const MCP_TOOL_COUNT = release.httpToolCount;
export const MCP_STDIO_TOOL_COUNT = release.stdioToolCount;

export const mcpStdioToolNames = {json.dumps(stdio, indent=2)} as const;

export const mcpTools = {json.dumps(rows, indent=2, ensure_ascii=False)} as const;

export type McpTool = (typeof mcpTools)[number];
"""
(root / "app/content/mcp-tools.ts").write_text(output, encoding="utf-8")
manifest = {
    "schema_version": "3.2", "version": version, "name": "Uoink MCP Tool Manifest",
    "description": "Local MCP tool inventory with exact registry schemas and supported transports. Both stdio and HTTP advertise flattened top-level schema variants for client compatibility; the server validates the exact registry schemas. Descriptions of X saves are worded for the default, one post per link.",
    "source": f"ryanbiddy/uoink@{commit}:uoink_mcp_tools.py",
    "generated": today, "tool_count": len(tools), "stdio_tool_count": len(stdio),
    "tools": [{**tool, "transports": ["stdio", "http"] if tool["name"] in stdio else ["http"]} for tool in tools],
}
(root / "public/mcp/manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"{commit}: {len(stdio)} stdio tools; {len(tools)} HTTP registry tools")
