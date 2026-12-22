// Links between GPU Lab and the owner's ordinary Möbius chats. All the agent's
// work happens there; gpu-lab.md (this app's skill) says how.
const post = (message) => window.parent.postMessage(message, '*')

export const openChat = (chatId) => post({ type: 'moebius:open-chat', chatId })

// A rental the owner started by hand has no chat yet: open one with the
// machine named, for the owner to finish and send.
export const startChat = (pod) =>
  post({ type: 'moebius:new-chat', draft: `Use my GPU Lab rental "${pod.pod_name}" (pod ${pod.id}) to ` })
