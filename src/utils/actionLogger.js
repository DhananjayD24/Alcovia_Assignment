export function record({ state, role, caller_id, args }, tool, details) {
  state.record({ tool, role, caller_id, ...args, ...details })
}
