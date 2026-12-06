import { ContactShadows, Grid, OrbitControls, OrthographicCamera, PerspectiveCamera } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { PergolaModel } from '../../models/PergolaModel'
import { useConfiguratorStore } from '../../store/configuratorStore'
import { getXRNavigator, registerARStarter, setActiveARSession, type XRSessionLike } from '../../services/arSession'
import { INITIAL_POSE } from '../../utils/camera'
import { buildLayout } from '../../utils/geometry'
import { CameraRig } from './CameraRig'
import { DimensionAnnotations } from './DimensionAnnotations'

export function PergolaScene() {
  const config = useConfiguratorStore((state) => state.config)
  const showGrid = useConfiguratorStore((state) => state.showGrid)
  const showDimensions = useConfiguratorStore((state) => state.showDimensions)
  const projection = useConfiguratorStore((state) => state.projection)
  const autoRotate = useConfiguratorStore((state) => state.autoRotate)
  const preset = useConfiguratorStore((state) => state.preset)
  const arActive = useConfiguratorStore((state) => state.arActive)
  const setArActive = useConfiguratorStore((state) => state.setArActive)
  const setArError = useConfiguratorStore((state) => state.setArError)
  const layout = useMemo(() => buildLayout(config), [config])
  const shadowSize = useThree((state) => (state.size.width < 800 ? 1024 : 2048))
  const gl = useThree((state) => state.gl)
  const arModel = useRef<THREE.Group>(null)
  const reticle = useRef<THREE.Mesh>(null)
  const latestHit = useRef<THREE.Matrix4 | null>(null)
  const hitSource = useRef<unknown>(null)
  const interior = preset === 'interior'
  const ground = Math.max(8, layout.width + layout.depth + 4)

  useEffect(() => registerARStarter(async () => {
    const xr = getXRNavigator().xr
    if (!xr) throw new Error('AR kërkon Chrome në Android me ARCore ose një shfletues që mbështet WebXR.')

    let session: XRSessionLike | null = null
    try {
      session = await xr.requestSession('immersive-ar', {
        requiredFeatures: ['hit-test'],
        optionalFeatures: ['dom-overlay'],
        domOverlay: { root: document.body },
      })
      gl.xr.enabled = true
      gl.xr.setReferenceSpaceType('local')
      await gl.xr.setSession(session as Parameters<typeof gl.xr.setSession>[0])
      setActiveARSession(session)
      setArActive(true)
      const viewerSpace = await session.requestReferenceSpace('viewer')
      hitSource.current = await session.requestHitTestSource({ space: viewerSpace })
      session.addEventListener('end', () => {
        setActiveARSession(null)
        setArActive(false)
      }, { once: true })
    } catch (error) {
      setActiveARSession(null)
      setArActive(false)
      if (session) void session.end().catch(() => undefined)
      const message = error instanceof Error ? error.message : 'Nuk u nis sesioni AR.'
      setArError(message)
      throw error
    }
  }), [gl, setArActive, setArError])

  useFrame((state, _delta, frame) => {
    if (!arActive || !frame || !reticle.current) return
    const referenceSpace = state.gl.xr.getReferenceSpace()
    if (!hitSource.current || !referenceSpace) return
    const hitFrame = frame as unknown as {
      getHitTestResults: (source: unknown) => Array<{ getPose: (space: unknown) => { transform: { matrix: Float32Array } } | null }>
    }
    const pose = hitFrame.getHitTestResults(hitSource.current)[0]?.getPose(referenceSpace)
    if (!pose) {
      reticle.current.visible = false
      latestHit.current = null
      return
    }
    const matrix = new THREE.Matrix4().fromArray(pose.transform.matrix as unknown as number[])
    latestHit.current = matrix
    reticle.current.visible = true
    reticle.current.matrix.copy(matrix)
    reticle.current.matrixAutoUpdate = false
  })

  useEffect(() => {
    const session = gl.xr.getSession()
    if (!session) return
    const onSelect = () => {
      if (!latestHit.current || !arModel.current) return
      arModel.current.matrix.copy(latestHit.current)
      arModel.current.matrixAutoUpdate = false
      arModel.current.visible = true
    }
    session.addEventListener('select', onSelect)
    return () => session.removeEventListener('select', onSelect)
  }, [arActive, gl])

  return (
    <>
      {!arActive && <color attach="background" args={['#e8eef4']} />}
      <hemisphereLight args={['#f8fafc', '#c5d0dc', 0.72]} />
      <ambientLight intensity={0.32} />
      <directionalLight
        position={[7, 9, 5]}
        intensity={2.8}
        color="#fff8f2"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-near={0.4}
        shadow-camera-far={24}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.00015}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[-6, 4.5, -3]} intensity={0.85} color="#e7eef8" />
      <directionalLight position={[0.5, 3.2, -7]} intensity={1.15} color="#ffffff" />

      {!arActive && showGrid && (
        <Grid
          args={[30, 30]}
          position={[0, 0.006, 0]}
          cellSize={0.5}
          cellThickness={0.55}
          cellColor="#d5d0c8"
          sectionSize={2}
          sectionThickness={1.05}
          sectionColor="#c2bbb2"
          fadeDistance={26}
          fadeStrength={1.5}
          infiniteGrid
        />
      )}

      {!arActive && <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.42}
        scale={ground}
        blur={2.4}
        far={4.2}
        resolution={1024}
        color="#8b97a6"
      />}

      {arActive ? (
        <>
          <group ref={arModel} visible={false}>
            <PergolaModel config={config} />
          </group>
          <mesh ref={reticle} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
            <ringGeometry args={[0.12, 0.18, 32]} />
            <meshBasicMaterial color="#1677ff" side={THREE.DoubleSide} />
          </mesh>
        </>
      ) : <PergolaModel config={config} />}
      {showDimensions && <DimensionAnnotations layout={layout} />}

      {!arActive && projection === 'orthographic' ? (
        <OrthographicCamera makeDefault position={INITIAL_POSE.position} zoom={80} near={-40} far={80} />
      ) : !arActive ? (
        <PerspectiveCamera makeDefault fov={36} near={0.08} far={80} position={INITIAL_POSE.position} />
      ) : null}

      {!arActive && <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan
        autoRotate={autoRotate && !interior}
        autoRotateSpeed={0.65}
        minPolarAngle={interior ? 0.2 : 0.08}
        maxPolarAngle={interior ? Math.PI * 0.58 : Math.PI / 2 - 0.04}
        minDistance={interior ? 0.25 : 1.4}
        maxDistance={interior ? Math.min(2.5, Math.max(1.2, layout.depth * 0.6)) : 32}
        target={INITIAL_POSE.target}
        zoomToCursor
      />}
      {!arActive && <CameraRig />}
    </>
  )
}
