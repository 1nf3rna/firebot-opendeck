import { action } from "@elgato/streamdeck";
import { BaseAction } from "../base-action";

@action({ UUID: "gg.inferna.firebot.display" })
export class DisplayAction extends BaseAction<{}> {}
