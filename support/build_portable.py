"""Build the double-clickable game and its Windows distribution from the local assets."""
import base64
import gzip
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / "game"
PORTABLE = ROOT / "index.html"


def encoded(data):
    return base64.b64encode(data).decode("ascii")


def module_map():
    # A data URL has no relative parent. Give local module imports a shared name.
    paths = [*GAME.glob("*.mjs"), GAME / "vendor/vision_bundle.mjs"]
    imports = {}
    references = re.compile(r"""((?:from\s+|import\(\s*)["'])(\.[^"']+\.mjs)(["'])""")
    for path in paths:
        def resolve(match):
            name = (path.parent / match[2]).resolve().relative_to(GAME).as_posix()
            return match[1] + "posebreak/" + name + match[3]
        code = references.sub(resolve, path.read_text(encoding="utf-8"))
        name = "posebreak/" + path.relative_to(GAME).as_posix()
        imports[name] = "data:text/javascript;base64," + encoded(code.encode("utf-8"))
    return '<script type="importmap">' + json.dumps({"imports": imports}) + '</script>'


def offline_assets():
    paths = {"model": GAME / "assets/pose_landmarker_lite.task"}
    for variant in ("wasm_internal", "wasm_nosimd_internal"):
        for ext in ("js", "wasm"):
            name = "vision_" + variant + "." + ext
            paths[name] = GAME / "vendor/wasm" / name
    parts = []
    for name, path in paths.items():
        compressed = gzip.compress(path.read_bytes(), compresslevel=6, mtime=0)
        parts.append(f'<script type="application/octet-stream" id="asset-{name}">{encoded(compressed)}</script>')
    parts.append("""
<script>
  (() => {
    async function unpack(name) {
      const data = atob(document.getElementById("asset-" + name).textContent);
      const bytes = new Uint8Array(data.length);
      for (let i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i);
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    }
    async function assetUrl(name, type) {
      return URL.createObjectURL(new Blob([await unpack(name)], {type}));
    }
    window.poseBreakOffline = {
      model: () => unpack("model"),
      async wasm(simd) {
        const name = simd ? "vision_wasm_internal" : "vision_wasm_nosimd_internal";
        const [wasmLoaderPath, wasmBinaryPath] = await Promise.all([
          assetUrl(name + ".js", "text/javascript"),
          assetUrl(name + ".wasm", "application/wasm")
        ]);
        return {wasmLoaderPath, wasmBinaryPath};
      }
    };
  })();
</script>""")
    return "\n".join(parts)


def build():
    html = (GAME / "index.html").read_text(encoding="utf-8")
    for asset in ("winter-harbor.webp", "padded-gate.webp", "winter-player.webp"):
        image = encoded((GAME / "assets" / asset).read_bytes())
        html = html.replace(f'src="assets/{asset}"', f'src="data:image/webp;base64,{image}"')
    font = encoded((GAME / "assets/BlackHanSans-Regular.ttf").read_bytes())
    css = (GAME / "style.css").read_text(encoding="utf-8")
    css = css.replace("assets/BlackHanSans-Regular.ttf", "data:font/ttf;base64," + font)
    html = html.replace('<link rel="stylesheet" href="style.css">', "<style>" + css + "</style>")
    credits = "\n\n".join(path.read_text(encoding="utf-8") for path in (
        GAME / "vendor/CREDITS.txt", GAME / "vendor/LICENSE.txt", GAME / "assets/FONT-LICENSE.txt"))
    entry = """<script type="module">
  import("posebreak/app.mjs").catch(() => {
    document.querySelector("#boot-message p").textContent = "게임을 열지 못했습니다. Edge 또는 Chrome에서 다시 열어 주세요.";
  });
</script>"""
    scripts = "\n".join([module_map(), offline_assets(), '<script type="text/plain" id="credits">'+credits+'</script>', entry])
    html, count = re.subn(r'<script type="module" id="game-entry">.*?</script>', lambda _: scripts, html, flags=re.S)
    if count != 1:
        raise ValueError("Missing game entry script")
    PORTABLE.write_text(html, encoding="utf-8")
    archive = ROOT / "포즈 돌파 - 축제 배포본.zip"
    staging = archive.with_suffix(".zip.new")
    files = [PORTABLE, ROOT / ".nojekyll", ROOT / "포즈 돌파 시작.cmd", ROOT / "축제 부스 사용법.txt"]
    files.extend(path for path in GAME.rglob("*") if path.is_file())
    files.extend([ROOT / "support/serve.ps1", Path(__file__).resolve()])
    with ZipFile(staging, "w", ZIP_DEFLATED, compresslevel=6) as package:
        for path in files:
            package.write(path, path.relative_to(ROOT))
    with ZipFile(staging) as package:
        if package.testzip():
            raise ValueError("Damaged archive")
    staging.replace(archive)


if __name__ == "__main__":
    build()
