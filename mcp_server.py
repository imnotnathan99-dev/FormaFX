"""Forma FX local stdio server. GPL-3.0-only, @imnotnathan99."""
import json
import os
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

ENGINE = Path(__file__).resolve().parent / "web" / "engine.js"
PARAMS = {"size": (10,140), "rotation": (-180,180), "density": (5,100),
          "glow": (0,100), "speed": (1,4), "x": (-50,50), "y": (-50,50)}
LAYER = {
    "type":"object", "required":["type"], "additionalProperties":False,
    "properties":{
        "type":{"type":"string","enum":["Slash","Plasma","Storm","Nova","Sigil","Embers"]},
        "color":{"type":"string","pattern":"^#[0-9A-Fa-f]{6}$"},
        **{k:{"type":"integer","minimum":lo,"maximum":hi} for k,(lo,hi) in PARAMS.items()}
    }
}
TOOL = {
    "name":"create_vfx",
    "description":("Compose a 2-second loop. Return editable Forma FX JSON and a transparent PNG. "
                   "Use sheet for a 4x4 Roblox flipbook. Position in percent from center, rotation in degrees. "
                   "Pass the previous layers with changes to revise an effect."),
    "inputSchema":{"type":"object","required":["layers"],"additionalProperties":False,
        "properties":{
            "layers":{"type":"array","items":LAYER,"minItems":1,"maxItems":8},
            "sheet":{"type":"boolean"},
            "frame":{"type":"integer","minimum":0,"maximum":15}
        }}
}

def create(args):
    frame = args.get("frame", 0)
    sheet = args.get("sheet", False)
    if type(frame) is not int or not 0 <= frame < 16 or type(sheet) is not bool:
        raise ValueError("Invalid frame or sheet")
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("FX_CHROME"))
        page = browser.new_page()
        page.add_script_tag(path=str(ENGINE))
        result = page.evaluate("""([input,sheet,frame])=>{
            const layers=validate(input)
            const png=render(layers,sheet,frame/16).toDataURL().split(',')[1]
            return {layers,png}
        }""", [args["layers"],sheet,frame])
        browser.close()
    return {"content":[{"type":"text","text":json.dumps({"layers":result["layers"]})},
                       {"type":"image","mimeType":"image/png","data":result["png"]}]}

def dispatch(req):
    method = req.get("method")
    params = req.get("params", {})
    if method == "initialize":
        version = params.get("protocolVersion")
        if version not in ("2024-11-05","2025-03-26","2025-06-18","2025-11-25"):
            version = "2025-06-18"
        return {"protocolVersion":version, "capabilities":{"tools":{}},
                "serverInfo":{"name":"forma-fx","version":"1.0.0"}}
    if method == "ping":
        return {}
    if method == "tools/list":
        return {"tools":[TOOL]}
    if method == "tools/call":
        if params.get("name") != "create_vfx":
            raise ValueError("Unknown tool")
        try:
            return create(params.get("arguments", {}))
        except Exception as exc:
            return {"isError":True,"content":[{"type":"text","text":str(exc)[:300]}]}
    raise NotImplementedError()

def main():
    for line in sys.stdin:
        response = {"jsonrpc":"2.0","id":None}
        try:
            req = json.loads(line)
            if not isinstance(req,dict) or "method" not in req:
                raise ValueError()
            if "id" not in req:
                continue
            response["id"] = req["id"]
            response["result"] = dispatch(req)
        except json.JSONDecodeError:
            response["error"] = {"code":-32700,"message":"Parse error"}
        except NotImplementedError:
            response["error"] = {"code":-32601,"message":"Method not found"}
        except Exception:
            response["error"] = {"code":-32602,"message":"Invalid request parameters"}
        print(json.dumps(response,separators=(",",":")),flush=True)

if __name__ == "__main__":
    main()
