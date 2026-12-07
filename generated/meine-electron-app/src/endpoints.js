import {EndpointRegistry, IPC_TYPES, IpcPublicError} from '@lopsta/electron-ipc';
/**
 * Create qualification endpoints without changing the canonical IPC package.
 * @param {Function} changed Called with the validated text before returning the echo.
 * @returns {EndpointRegistry} Registry containing echo and a deliberate public-error route.
 * @throws {Error} When the canonical registry rejects a definition.
 * @example createEndpoints(text => console.log(text));
 */
export function createEndpoints(changed) {
  const registry = new EndpointRegistry();
  registry.register({route:'probe.echo',types:[IPC_TYPES.QUERY],
    validateRequest:p => !!p && typeof p.text === 'string' && p.text.length <= 100,
    validateResponse:p => !!p && typeof p.text === 'string',
    handler:async ({message}) => { changed(message.PAYLOAD.text); return {text:message.PAYLOAD.text}; }});
  registry.register({route:'probe.fail',types:[IPC_TYPES.QUERY],
    validateRequest:p => p === null,validateResponse:() => false,
    handler:async () => { throw new IpcPublicError('PROBE_EXPECTED','Absichtlicher Testfehler'); }});
  return registry;
}
