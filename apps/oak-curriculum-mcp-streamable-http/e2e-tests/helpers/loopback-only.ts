/**
 * Refuses every TCP connection of this process that does not go to loopback.
 *
 * Importing it puts the refusal in place, so it is imported before the code it
 * holds back. It stands at the socket, under `fetch`, `http` and `tls` alike,
 * so a library's own copy of `fetch` meets it too. A refusal is also written
 * to stderr, since the caller may swallow the error.
 */
import net from 'node:net';

/** Node takes a missing host for localhost, and a Unix socket has none. */
const LOOPBACK_HOSTS: ReadonlySet<unknown> = new Set([undefined, 'localhost', '127.0.0.1', '::1']);

/** `connect` takes options, the same in an array (Node's own calls), or a port and a host. */
function readHost([first, second]: readonly unknown[]): unknown {
  const target: unknown = Array.isArray(first) ? first[0] : first;
  if (typeof target === 'object' && target !== null) {
    return 'host' in target ? target.host : undefined;
  }
  return typeof second === 'string' ? second : undefined;
}

net.Socket.prototype.connect = new Proxy(net.Socket.prototype.connect, {
  apply(connect, socket, args: unknown[]): unknown {
    if (!LOOPBACK_HOSTS.has(readHost(args))) {
      process.stderr.write('Refused a connection that does not go to loopback\n');
      throw new Error('Refused a connection that does not go to loopback');
    }
    return Reflect.apply(connect, socket, args);
  },
});
