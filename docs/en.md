# Sony Projector

Sony video projectors: turn on, turn off and get status over the network

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Sony Projector** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Enable the network control (PJ Talk / SDCP) in the projector menu and give it a fixed IP address. Then open the **Configuration** tab of the integration:

- **Projector address**: the IP address or host name of the projector (required).
- **SDCP port**: 53484 by default.
- **Refresh interval**: how often the state is read, 60 seconds minimum.

Use **Test the connection** to check that the projector answers. Everything stays on your local network: no cloud, no account.

## Usage

Run a scan in Gladys and add the **Sony Projector** device: its **Power** switch turns the projector on or off and follows its real state (warming up counts as on).

## Scenes and dashboards

- Triggers: **Projector power changed** (filter on the new state; variables `state` and `status`: standby, warming_up, on, cooling_down) and **Projector unreachable**.
- Actions: **Turn the projector on**, **Turn the projector off** and **Read the projector status**, which return `state` and `status`.
- Widget **Projector**: the current phase, with turn on and turn off buttons.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-sony-projector/issues).
