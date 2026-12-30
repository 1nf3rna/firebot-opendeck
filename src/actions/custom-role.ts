import streamDeck, { action, KeyDownEvent } from "@elgato/streamdeck";
import { BaseAction } from "../base-action";
import { timed } from "../diagnostics";
import firebotManager from "../firebot-manager";
import { FirebotInstance } from "../types/firebot";

@action({ UUID: "io.github.inferna.firebot-opendeck.customrole" })
export class CustomRoleAction extends BaseAction<CustomRoleActionSettings> {
  override async onKeyDown(
    ev: KeyDownEvent<BaseActionSettings<CustomRoleActionSettings>>,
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

    const customRoleId = ev.payload.settings.action?.id;
    if (!customRoleId) {
      streamDeck.logger.error(
        `No custom role ID set for action ${ev.action.id}`,
      );
      return ev.action.showAlert();
    }

    const customRole = instance.data.customRoles[customRoleId];

    if (!customRole) {
      streamDeck.logger.error(
        `No custom role found with ID: ${customRoleId} for action ${ev.action.id}`,
      );
      return ev.action.showAlert();
    }

    timed(
      `Action ${ev.action.id} customRoles.clearCustomRoleViewers at ${instance.endpoint}`,
      () => instance.client.customRoles.clearCustomRoleViewers(customRoleId),
    ).catch((error) => {
      streamDeck.logger.error(
        `Failed to clear viewers for custom role ${customRoleId} on action ${ev.action.id}: ${error}`,
      );
      ev.action.showAlert();
    });
  }
}
