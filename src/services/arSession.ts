type ARStarter = () => Promise<void>
type XRReferenceSpaceLike = unknown
type XRSessionLike = EventTarget & {
  requestReferenceSpace: (type: string) => Promise<XRReferenceSpaceLike>
  requestHitTestSource: (options: { space: XRReferenceSpaceLike }) => Promise<unknown>
  end: () => Promise<void>
}
type XRNavigatorLike = Navigator & {
  xr?: { requestSession: (mode: 'immersive-ar', options: Record<string, unknown>) => Promise<XRSessionLike> }
}

let startARHandler: ARStarter | null = null
let activeSession: XRSessionLike | null = null

export function registerARStarter(start: ARStarter): () => void {
  startARHandler = start
  return () => {
    if (startARHandler === start) startARHandler = null
  }
}

export function startAR(): Promise<void> {
  if (!startARHandler) return Promise.reject(new Error('Pamja AR ende nuk është gati.'))
  return startARHandler()
}

export function setActiveARSession(session: XRSessionLike | null): void {
  activeSession = session
}

export async function stopAR(): Promise<void> {
  await activeSession?.end()
}

export type { XRSessionLike }
export function getXRNavigator(): XRNavigatorLike {
  return navigator as XRNavigatorLike
}
