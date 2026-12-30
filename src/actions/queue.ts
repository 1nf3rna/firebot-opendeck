import streamDeck, { Action, action, KeyDownEvent } from "@elgato/streamdeck";
import { BaseAction } from "../base-action";
import { timed } from "../diagnostics";
import firebotManager from "../firebot-manager";
import { FirebotInstance } from "../types/firebot";

@action({ UUID: "io.github.inferna.firebot-opendeck.queue" })
export class QueueAction extends BaseAction<QueueActionSettings> {
  override async onKeyDown(
    ev: KeyDownEvent<BaseActionSettings<QueueActionSettings>>,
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
    const queueAction = ev.payload.settings.action?.action;

    if (queueAction == null || queueAction === "") {
      streamDeck.logger.warn(`No queue action set for action ${ev.action.id}`);
      return ev.action.showAlert();
    }

    const queue = instance.data.queues[queueId];

    if (!queue) {
      streamDeck.logger.error(`No effect queue found with ID: ${queueId}`);
      return ev.action.showAlert();
    }

    if (queue.type !== "manual" && queueAction === "trigger") {
      streamDeck.logger.error(
        `Cannot trigger next effect on a non-manual queue (ID: ${queueId})`,
      );
      return ev.action.showAlert();
    }

    if (
      queue.type === "manual" &&
      (queueAction === "pause" ||
        queueAction === "resume" ||
        queueAction === "toggle")
    ) {
      streamDeck.logger.error(
        `Cannot ${queueAction} a manual queue (ID: ${queueId})`,
      );
      return ev.action.showAlert();
    }

    try {
      if (queueAction === "trigger") {
        await timed(
          `Action ${ev.action.id} queues.triggerEffectQueue at ${instance.endpoint}`,
          () => instance.client.queues.triggerEffectQueue(queueId),
        );
      } else {
        await timed(
          `Action ${ev.action.id} queues.updateEffectQueue at ${instance.endpoint}`,
          () => instance.client.queues.updateEffectQueue(queueId, queueAction),
        );
      }
    } catch (error) {
      streamDeck.logger.error(
        `Failed to perform queue action '${queueAction}' on queue ID ${queueId}: ${(error as Error).message}`,
      );
      ev.action.showAlert();
    }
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

    const queue = instance.data.queues[settings.action?.id || ""];

    if (!queue) {
      return;
    }

    action.setState(queue.active ? 0 : 1);
  }
}
