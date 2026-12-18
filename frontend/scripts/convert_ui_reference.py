"""Convert the supplied static UI reference files to App Router JSX pages."""

from __future__ import annotations

import html
import json
import re
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "UI reference" / "stitch_interface_design_replica"
ROUTES = ROOT / "frontend" / "app" / "ui-reference"
COMPONENT = ROOT / "frontend" / "components" / "reference"

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
TAG_NAMES = {
    "lineargradient": "linearGradient",
    "radialgradient": "radialGradient",
    "clippath": "clipPath",
    "foreignobject": "foreignObject",
    "textpath": "textPath",
    "feblend": "feBlend",
    "fecolormatrix": "feColorMatrix",
    "fecomponenttransfer": "feComponentTransfer",
    "fefunca": "feFuncA",
    "fefuncb": "feFuncB",
    "fefuncg": "feFuncG",
    "fefuncr": "feFuncR",
    "fegaussianblur": "feGaussianBlur",
    "feoffset": "feOffset",
    "femerge": "feMerge",
    "femergenode": "feMergeNode",
}
ATTR_NAMES = {
    "class": "className",
    "for": "htmlFor",
    "tabindex": "tabIndex",
    "colspan": "colSpan",
    "rowspan": "rowSpan",
    "contenteditable": "contentEditable",
    "crossorigin": "crossOrigin",
    "readonly": "readOnly",
    "autofocus": "autoFocus",
    "maxlength": "maxLength",
    "minlength": "minLength",
    "srcset": "srcSet",
    "datetime": "dateTime",
    "viewbox": "viewBox",
    "preserveaspectratio": "preserveAspectRatio",
    "gradientunits": "gradientUnits",
    "gradienttransform": "gradientTransform",
    "stopcolor": "stopColor",
    "stopopacity": "stopOpacity",
    "fillrule": "fillRule",
    "cliprule": "clipRule",
    "stroke-width": "strokeWidth",
    "stroke-linecap": "strokeLinecap",
    "stroke-linejoin": "strokeLinejoin",
    "stroke-dasharray": "strokeDasharray",
    "stroke-dashoffset": "strokeDashoffset",
    "fill-opacity": "fillOpacity",
    "fill-rule": "fillRule",
    "text-anchor": "textAnchor",
    "dominant-baseline": "dominantBaseline",
    "font-family": "fontFamily",
    "font-size": "fontSize",
    "font-weight": "fontWeight",
    "xlink:href": "xlinkHref",
    "xml:space": "xmlSpace",
}
BOOLEAN_ATTRS = {"disabled", "checked", "required", "readonly", "selected", "autofocus", "multiple", "controls", "loop", "muted", "open", "novalidate", "hidden", "playsinline"}
ROUTE_LINKS = {
    "AboutUs.html": "weatherswim_about_us",
    "ActionPlan.html": "weatherswim_action_plan",
    "WeatherSwimDashboard.html": "weatherswim_dashboard",
    "DisasterDetails.html": "weatherswim_disaster_details",
    "DisputedItems.html": "weatherswim_disputed_items",
    "DocumentsPage.html": "weatherswim_documents",
    "ProfilePage.html": "weatherswim_profile",
    "AlertBroadcasts.html": "weatherswim_public_alert_broadcasts",
    "ResearchPage.html": "weatherswim_research",
    "SettingsPage.html": "weatherswim_system_settings_thresholds",
    "SignIn.html": "weatherswim_sign_in",
    "SignUp.html": "weatherswim_sign_up",
}


def repair_text(value: str) -> str:
    if "â" not in value and "Â" not in value:
        return value
    try:
        return value.encode("cp1252").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        return value


class Node:
    def __init__(self, tag: str, attrs: list[tuple[str, str | None]] | None = None):
        self.tag = tag
        self.attrs = attrs or []
        self.children: list[Node | str] = []


class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("root")
        self.stack = [self.root]
        self.body: Node | None = None
        self.scripts: list[str] = []
        self.styles: list[str] = []
        self.fonts: list[str] = []
        self.title = ""
        self._capture: str | None = None
        self._capture_attrs: dict[str, str | None] = {}
        self._capture_text: list[str] = []
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        attrs_dict = dict(attrs)
        if tag == "title":
            self._in_title = True
        if tag == "link" and attrs_dict.get("rel") == "stylesheet" and "fonts.googleapis.com" in (attrs_dict.get("href") or ""):
            self.fonts.append(attrs_dict["href"])
        if tag == "style" or tag == "script":
            self._capture = tag
            self._capture_attrs = attrs_dict
            self._capture_text = []
            return
        if tag in {"html", "head", "meta", "link", "title"}:
            return
        node = Node(tag, attrs)
        self.stack[-1].children.append(node)
        if tag == "body":
            self.body = node
            self.stack = [node]
        elif tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        if tag in {"meta", "link"}:
            return
        self.stack[-1].children.append(Node(tag, attrs))

    def handle_endtag(self, tag):
        if self._capture == tag:
            text = "".join(self._capture_text)
            if tag == "style":
                self.styles.append(text)
            elif not self._capture_attrs.get("src") and self._capture_attrs.get("id") != "tailwind-config":
                self.scripts.append(text)
            self._capture = None
            self._capture_text = []
            return
        if tag == "title":
            self._in_title = False
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        data = repair_text(data)
        if self._capture:
            self._capture_text.append(data)
        elif self._in_title:
            self.title += data
        elif self.body:
            self.stack[-1].children.append(data)

    def handle_entityref(self, name):
        self.handle_data(html.unescape(f"&{name};"))

    def handle_charref(self, name):
        self.handle_data(html.unescape(f"&#{name};"))


def jsx_style(value: str) -> str:
    pairs = []
    for declaration in value.split(";"):
        if ":" not in declaration:
            continue
        key, val = declaration.split(":", 1)
        key, val = key.strip(), val.strip()
        if not key or not val or "!important" in val:
            continue
        js_key = key if key.startswith("--") else re.sub(r"-([a-z])", lambda m: m.group(1).upper(), key)
        pairs.append(f"{json.dumps(js_key)}: {json.dumps(val, ensure_ascii=False)}")
    return "{{" + ", ".join(pairs) + "}}"


def serialize(node: Node, indent: int, asset_prefix: str) -> str:
    pad = "  " * indent
    if node.tag == "root":
        return "\n".join(serialize(child, indent, asset_prefix) for child in node.children if isinstance(child, Node))
    if isinstance(node, str):
        return ""
    if node.tag == "textarea":
        value = "".join(child for child in node.children if isinstance(child, str)).strip()
        node.attrs = [(key, val) for key, val in node.attrs if key != "value"]
        node.attrs.append(("defaultValue", value))
        node.children = []
    if node.tag == "select":
        selected = []
        def find_selected(parent: Node):
            for child in parent.children:
                if not isinstance(child, Node):
                    continue
                if child.tag == "option":
                    attrs_map = dict(child.attrs)
                    if "selected" in attrs_map:
                        selected.append(attrs_map.get("value") or "".join(x for x in child.children if isinstance(x, str)).strip())
                find_selected(child)
        find_selected(node)
        if selected and not any(key in {"value", "defaultValue"} for key, _ in node.attrs):
            node.attrs.append(("defaultValue", json.dumps(selected if "multiple" in dict(node.attrs) else selected[0])))
    attrs = []
    for key, value in node.attrs:
        if key.startswith("on"):
            continue
        if node.tag == "option" and key == "selected":
            continue
        if key == "style":
            attrs.append(f"style={jsx_style(value or '')}")
            continue
        if key == "class":
            attrs.append(f"className={json.dumps(value or '', ensure_ascii=False)}")
            continue
        if key == "value" and node.tag in {"input", "textarea", "select"}:
            key = "defaultValue"
        if key == "checked" and node.tag == "input":
            key = "defaultChecked"
        if key == "defaultValue" and isinstance(value, str) and (value.startswith('"') or value.startswith('[')):
            attrs.append(f"defaultValue={{{value}}}")
            continue
        if key == "href" and value:
            for file_name, route in ROUTE_LINKS.items():
                if value.endswith(file_name):
                    value = f"/ui-reference/{route}"
                    break
        if key == "src" and value and not re.match(r"^(?:[a-z]+:|/|#|data:)", value, re.I):
            value = f"{asset_prefix}/{value}"
        if key.startswith(("aria-", "data-")):
            attr = key
        else:
            attr = ATTR_NAMES.get(key, re.sub(r"-([a-z])", lambda m: m.group(1).upper(), key))
        if key in BOOLEAN_ATTRS:
            if value is None or value == "" or value == key:
                attrs.append(f"{attr}={{true}}")
            elif value.lower() not in {"false", "0"}:
                attrs.append(f"{attr}={{true}}")
            continue
        value = repair_text(value) if value is not None else value
        if value is None:
            attrs.append(f"{attr}={{true}}")
        else:
            attrs.append(f"{attr}={{{json.dumps(value, ensure_ascii=False)}}}")
    attr_text = (" " + " ".join(attrs)) if attrs else ""
    tag = TAG_NAMES.get(node.tag, node.tag)
    if node.tag in VOID:
        return f"{pad}<{tag}{attr_text} />"
    children = []
    for child in node.children:
        if isinstance(child, Node):
            if child.tag in {"script", "style"}:
                continue
            children.append(serialize(child, indent + 1, asset_prefix))
        else:
            if child.isspace():
                if child and children and children[-1].lstrip().startswith("<"):
                    children.append(f'{"  " * (indent + 1)}{{" "}}')
                continue
            children.append(f'{"  " * (indent + 1)}{{{json.dumps(child, ensure_ascii=False)}}}')
    if not children:
        return f"{pad}<{tag}{attr_text} />"
    inner = "\n".join(children)
    return f"{pad}<{tag}{attr_text}>\n{inner}\n{pad}</{tag}>"


def main():
    for folder in sorted(SOURCE.glob("weatherswim_*")):
        source = folder / "code.html"
        if not source.exists():
            continue
        parser = Parser()
        parser.feed(source.read_text(encoding="utf-8"))
        if not parser.body:
            raise RuntimeError(f"No body found in {source}")
        body_class = dict(parser.body.attrs).get("class", "")
        body = "\n".join(serialize(child, 3, f"/ui-reference/{folder.name}") for child in parser.body.children if isinstance(child, Node))
        scripts = json.dumps(parser.scripts, ensure_ascii=False)
        styles = json.dumps("\n".join(parser.styles), ensure_ascii=False)
        fonts = json.dumps(list(dict.fromkeys(parser.fonts)), ensure_ascii=False)
        title = (parser.title or folder.name.replace("_", " ")).strip()
        description = f"UI reference screen: {title}."
        output = ROUTES / folder.name / "page.jsx"
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(
            f'''import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {{
  title: {json.dumps(title + " | Action For Disaster", ensure_ascii=False)},
  description: {json.dumps(description, ensure_ascii=False)},
}};

const interactions = {scripts};
const referenceStyles = {styles};
const referenceFonts = {fonts};

export default function ReferencePage() {{
  return (
    <ReferenceScreen bodyClass={{{json.dumps(body_class, ensure_ascii=False)}}} interactions={{interactions}} styles={{referenceStyles}} fonts={{referenceFonts}}>
      {{/* Source page content converted to JSX. */}}
{body}
    </ReferenceScreen>
  );
}}
''',
            encoding="utf-8",
        )
        print(f"Converted {folder.name} -> {output.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
