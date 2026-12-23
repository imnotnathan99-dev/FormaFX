<p align="center"><img src="web/icon.webp" width="112" alt="Forma FX"></p>

# Forma FX

Make looping effects on Android or in a browser. Combine up to eight layers, drag to position them and scrub a two-second timeline. The editor runs offline. No account or API key is required.

## Edit a project

Open web/index.html in a modern browser or install the Android build on Android 9+ with an up-to-date System WebView. Choose **New project** or open examples/ThunderCut.json. Select a layer and tap a thumbnail to change its effect and reset its color. Scroll down for size, rotation, particle density, glow, speed and offsets. Tap the grid to inspect transparency. Moving the timeline pauses playback.

**Resume project** restores the most recent autosave on this device. Use **Export → Editable project** to save separate copies before starting another project. Clearing app data removes the autosave.

## Export

- **Transparent PNG** saves the current frame at 1024 × 1024.
- **Flipbook** saves a transparent 1024 × 1024 sheet of 16 frames in row order. Each frame measures 256 × 256 pixels. For other engines use a 4 × 4 grid looping at 8 fps and additive blending.
- **Roblox Studio** requires a manual image upload. Import the sheet through Asset Manager, copy the image asset ID and enter its digits in Forma FX. Save the Luau script. Review it and paste its contents in the Studio Command Bar in edit mode. It creates an invisible anchored part at (0, 5, 0) with an attachment and a looping ParticleEmitter. Move the selected part or reparent its attachment. The script makes no uploads.
- **JSON** preserves the editable layers. The PNG files contain rendered pixels only.

## AI authoring with MCP

A separate desktop AI client supplies the language model. It calls a local Python stdio server to render effects using the same JavaScript as the Android app. The phone imports the returned project manually. There is no bundled language model or cloud API.

Use Python 3.10 or newer. In the project directory run the following commands.

```sh
python -m pip install playwright
python -m playwright install chromium
python test_mcp.py
```

Configure your MCP client using absolute paths to that Python interpreter and the server.

```json
{
  "mcpServers": {
    "forma-fx": {
      "command": "/absolute/path/to/python",
      "args": ["/absolute/path/to/FormaFX/mcp_server.py"]
    }
  }
}
```

Try asking “Use create_vfx for a cyan Slash around a violet Storm core at size 45. Show frame 3 and return the project JSON.” Copy the JSON into **MCP → Import AI project**. To make a flipbook in the client, ask it to call create_vfx with the same layers and sheet set to true. The server returns PNG image content and JSON text without writing files.

## Android build

Install JDK 17, Android SDK Platform 35 and Build Tools 35.0.0, ImageMagick with convert, Bash and zip. Set ANDROID_HOME to the SDK directory. Set BUILD_TOOLS if the tools live in another directory. Run `bash build.sh`. The output is FormaFX.apk. By default the build makes a local test keystore under ~/.android. For releases supply KEYSTORE and STOREPASS through the environment. Keep the private key out of source control. Android updates need the same signing key.

## License

Copyright © 2026 @imnotnathan99. Distributed under the GNU General Public License version 3 only. See [LICENSE](LICENSE). Provided without warranty.
