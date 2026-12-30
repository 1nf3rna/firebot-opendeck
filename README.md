# Firebot-OpenDeck

Control Firebot from [OpenDeck](https://github.com/nekename/OpenDeck) on Linux, Windows, or macOS. OpenDeck is the only supported host.

> [!IMPORTANT]
> This project is not affiliated with or endorsed by crowbartools, creators of Firebot.

## Install

1. Install Node.js 20 or newer and make sure OpenDeck can run `node`.
2. Download `io.github.inferna.firebot-opendeck-v<version>.streamDeckPlugin` or the equivalent `.zip` file.
3. Install the file from the Plugins page in OpenDeck.
4. Add an action from the Firebot-OpenDeck category to a key. The plugin connects to `localhost` by default. Use the instance manager in the action settings to add another Firebot host.

OpenDeck treats `io.github.inferna.firebot-opendeck` as a new plugin. If you used an earlier plugin ID, reassign your keys to actions from this build.

## Build

To build from a release, download a **Source code** archive from GitHub, extract it and open the extracted directory.

Run `npm ci`, `npm test`, `npm run build`, then `npm run pack`. The archive is written to `dist/`.
For a debug archive, run `npm run build:dev` and `npm run pack -- --debug`.
Use `npm run watch` to rebuild on changes. Reload the plugin in OpenDeck after updating the installed files.

The manifest uses [OpenDeck's platform-specific CodePaths](https://github.com/nekename/OpenDeck/blob/main/src-tauri/src/plugins/mod.rs) to launch the same JavaScript bundle on each platform. The SDK, SDPI components, `.sdPlugin` directory and `.streamDeckPlugin` archive use the compatible plugin protocol. The manifest's `Software.MinimumVersion` is a protocol requirement for the SDK's message identifiers.

## Diagnostics

The plugin writes logs to the `logs` directory inside its installed plugin folder.
Use the debug build for detailed connection, timing and action logs. Review logs for instance details and action settings before sharing them.
