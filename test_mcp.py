import base64
import json
from pathlib import Path
import struct
import subprocess
import sys

def check():
    params = {"name":"create_vfx","arguments":{"layers":[{"type":"Slash","color":"#29dfff"},{"type":"Storm","size":49}]}}
    calls = [("initialize",{}),("tools/list",{}),("tools/call",params),
             ("tools/call",{"name":"create_vfx","arguments":{"layers":[]}})]
    payload = "".join(json.dumps(dict(jsonrpc="2.0",id=i,method=m,params=p))+"\n"
                      for i,(m,p) in enumerate(calls))
    server = Path(__file__).with_name("mcp_server.py")
    result = subprocess.run([sys.executable,str(server)],input=payload,text=True,capture_output=True,check=True)
    init, listing, good, bad = [json.loads(s)["result"] for s in result.stdout.splitlines()]
    assert "tools" in init["capabilities"]
    assert listing["tools"][0]["name"] == "create_vfx"
    assert not good.get("isError"),good["content"][0]
    assert len(json.loads(good["content"][0]["text"])["layers"]) == 2
    png = base64.b64decode(good["content"][1]["data"])
    assert png.startswith(b"\x89PNG") and struct.unpack(">II",png[16:24]) == (1024,1024)
    assert bad["isError"]
    print("MCP discovery, project, image and invalid input passed")

if __name__ == "__main__":
    check()
