import streamDeck, { action, KeyDownEvent } from "@elgato/streamdeck";
import { BaseAction } from "../base-action";
import { timed } from "../diagnostics";
import firebotManager from "../firebot-manager";
import { FirebotInstance } from "../types/firebot";
import { findAndReplaceVariables } from "../variables";

@action({ UUID: "io.github.inferna.firebot-opendeck.counter" })
export class CounterAction extends BaseAction<CounterActionSettings> {
  override async onKeyDown(
    ev: KeyDownEvent<BaseActionSettings<CounterActionSettings>>,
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

    const counterId = ev.payload.settings.action?.id;
    let value = ev.payload.settings.action?.value || 1;

    if (typeof value !== "number") {
      value = Number(
        await findAndReplaceVariables(String(value), {
          instance,
          settings: ev.payload.settings,
          actionId: ev.action.manifestId,
        }),
      );
      if (isNaN(value)) {
        streamDeck.logger.error(
          `Invalid counter value: ${ev.payload.settings.action?.value}`,
        );
        return ev.action.showAlert();
      }
    }

    const overrideValue = ev.payload.settings.action?.action === "set";
    if (!counterId) {
      streamDeck.logger.error(`No counter ID set for action ${ev.action.id}`);
      return ev.action.showAlert();
    }
    timed(
      `Action ${ev.action.id} counters.updateCounter at ${instance.endpoint}`,
      () =>
        instance.client.counters.updateCounter(counterId, value, overrideValue),
    ).catch((err) => {
      streamDeck.logger.error(`Failed to update counter: ${err.message}`);
      ev.action.showAlert();
    });
  }
}
