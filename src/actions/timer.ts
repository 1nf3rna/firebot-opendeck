import streamDeck, { Action, action, KeyDownEvent } from "@elgato/streamdeck";
import { BaseAction } from "../base-action";
import { timed } from "../diagnostics";
import firebotManager from "../firebot-manager";
import { FirebotInstance } from "../types/firebot";

@action({ UUID: "io.github.inferna.firebot-opendeck.timer" })
export class TimerAction extends BaseAction<TimerActionSettings> {
  override async onKeyDown(
    ev: KeyDownEvent<BaseActionSettings<TimerActionSettings>>,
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

    const queueId = ev.payload.settings.action?.id || "";
    const timerAction = ev.payload.settings.action?.action;

    if (timerAction == null) {
      streamDeck.logger.warn(`No timer action set for action ${ev.action.id}`);
      return ev.action.showAlert();
    }

    const timer = instance.data.timers[queueId];

    if (!timer) {
      streamDeck.logger.error(`No timer found with ID: ${queueId}`);
      return ev.action.showAlert();
    }

    timed(
      `Action ${ev.action.id} timers.updateTimer at ${instance.endpoint}`,
      () => instance.client.timers.updateTimer(queueId, timerAction),
    ).catch((error) => {
      streamDeck.logger.error(
        `Failed to perform timer action '${timerAction}' on timer ID ${queueId}: ${error.message}`,
      );
      ev.action.showAlert();
    });
  }

  override async update(
    action?: Action<BaseActionSettings<QueueActionSettings>> | undefined,
  ): Promise<void> {
    await super.update(action);

    if (!action || !action.isKey()) {
      return;
    }

    const settings =
      await action.getSettings<BaseActionSettings<QueueActionSettings>>();
    let instance: FirebotInstance;

    try {
      instance = firebotManager.getInstance(settings.endpoint || "");
    } catch (error) {
      streamDeck.logger.error(
        `No Firebot instance found for endpoint: ${settings.endpoint}`,
      );
      return;
    }

    const timer = instance.data.timers[settings.action?.id || ""];

    if (!timer) {
      return;
    }

    action.setState(timer.active ? 0 : 1);
  }
}
