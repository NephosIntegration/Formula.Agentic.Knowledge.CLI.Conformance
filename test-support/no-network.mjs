/**
 * Installed-assessment guard used by the package smoke test. Refuse Node's
 * socket connects, UDP sends and fetch calls under test. Sync built-in ESM
 * exports after patching so named imports see the same functions. This is a
 * process-level test sentinel, not an OS network isolation claim.
 */
import net from "node:net";
import dgram from "node:dgram";
import { syncBuiltinESMExports } from "node:module";

function denied() {
  throw new Error("Network use is forbidden during the installed assessment smoke test.");
}
net.Socket.prototype.connect = denied;
dgram.Socket.prototype.connect = denied;
dgram.Socket.prototype.send = denied;
globalThis.fetch = denied;
syncBuiltinESMExports();
