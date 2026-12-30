import streamDeck, { action, KeyDownEvent } from "@elgato/streamdeck";
import { BaseAction } from "../base-action";
import { timed } from "../diagnostics";
import firebotManager from "../firebot-manager";
import { FirebotInstance } from "../types/firebot";
import { findAndReplaceVariables } from "../variables";

@action({ UUID: "io.github.inferna.firebot-opendeck.command" })
export class CommandAction extends BaseAction<CommandActionSettings> {
  override async onKeyDown(
    ev: KeyDownEvent<BaseActionSettings<CommandActionSettings>>,
  ): Promise<void> {
    await this.waitUntilReady();
    let instance: FirebotInstance;

    try {
      instance = firebotManager.getInstance(ev.payload.settings.endpoint || "");
    } catch {
      streamDeck.logger.error(
        `No Firebot instance found for endpoint: ${ev.payload.settings.endpoint}`,
      );
      return ev.action.showAlert();
    }

    const commandId = ev.payload.settings.action?.id;
    const rawArgs = await findAndReplaceVariables(
      ev.payload.settings.action?.args || "",
      {
        instance,
        settings: ev.payload.settings,
        actionId: ev.action.manifestId,
      },
    );
    const args =
      typeof rawArgs === "string" ? rawArgs : JSON.stringify(rawArgs);
    if (!commandId) {
      streamDeck.logger.error(`No command ID set for action ${ev.action.id}`);
      return ev.action.showAlert();
    }
    const command = instance.data.commands[commandId];
    if (!command) {
      streamDeck.logger.error(`No command found with ID: ${commandId}`);
      return ev.action.showAlert();
    }

    try {
      if (command.type === "system") {
        await timed(
          `Action ${ev.action.id} commands.runSystemCommand at ${instance.endpoint}`,
          () => instance.client.commands.runSystemCommand(commandId, args),
        );
      } else if (command.type === "custom") {
        await timed(
          `Action ${ev.action.id} commands.runCustomCommand at ${instance.endpoint}`,
          () => instance.client.commands.runCustomCommand(commandId, args),
        );
      }
    } catch (err) {
      streamDeck.logger.error(
        `Failed to run command: ${(err as Error).message}`,
      );
      ev.action.showAlert();
    }
  }
}
