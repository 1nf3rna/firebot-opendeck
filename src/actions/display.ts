import { action } from "@elgato/streamdeck";
import { BaseAction } from "../base-action";

@action({ UUID: "io.github.inferna.firebot-opendeck.display" })
export class DisplayAction extends BaseAction<{}> {}
