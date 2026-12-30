import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("only OpenDeck platform targets expose the plugin entry point", async () => {
  const url = new URL(
    "../io.github.inferna.firebot-opendeck.sdPlugin/manifest.json",
    import.meta.url,
  );
  const manifest = JSON.parse(await readFile(url, "utf8"));
  for (const key of ["CodePath", "CodePathMac", "CodePathWin"]) {
    assert.equal(manifest[key], undefined);
  }
  for (const [platform, target] of Object.entries({
    linux: "unknown-linux-gnu",
    mac: "apple-darwin",
    windows: "pc-windows-msvc",
  })) {
    assert.ok(manifest.OS.some((os) => os.Platform === platform));
    for (const arch of ["x86_64", "aarch64"]) {
      assert.equal(manifest.CodePaths[`${arch}-${target}`], "bin/plugin.js");
    }
  }
});
