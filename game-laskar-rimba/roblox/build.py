# Menggabungkan server.lua dan client.lua menjadi LaskarRimba.rbxlx
import pathlib
import xml.dom.minidom

here = pathlib.Path(__file__).parent


def item(cls, ref, name, children="", props=""):
    return (f'<Item class="{cls}" referent="{ref}"><Properties><string name="Name">{name}</string>'
            f"{props}</Properties>{children}</Item>")


def source(file):
    return f'<ProtectedString name="Source"><![CDATA[{(here / file).read_text()}]]></ProtectedString>'


xml_text = '<roblox version="4">' + "".join([
    item("Workspace", "R1", "Workspace", props='<bool name="StreamingEnabled">false</bool>'),
    item("ServerScriptService", "R2", "ServerScriptService",
         item("Script", "R3", "Game", props=source("server.lua"))),
    item("StarterPlayer", "R4", "StarterPlayer",
         item("StarterPlayerScripts", "R5", "StarterPlayerScripts",
              item("LocalScript", "R6", "Kontrol", props=source("client.lua")))),
]) + "</roblox>"
xml.dom.minidom.parseString(xml_text)
(here / "LaskarRimba.rbxlx").write_text(xml_text)
