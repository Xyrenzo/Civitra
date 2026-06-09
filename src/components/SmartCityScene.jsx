import { Canvas, useFrame } from '@react-three/fiber'
import { Float, OrbitControls } from '@react-three/drei'
import { useRef } from 'react'

function RoadNetwork() {
  const groupRef = useRef(null)

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.08
  })

  const nodes = [
    [-2.5, 0, -1.2],
    [-1.2, 0, 0.7],
    [0.1, 0, -0.25],
    [1.3, 0, 0.9],
    [2.5, 0, -0.85],
  ]

  return (
    <group ref={groupRef}>
      <gridHelper args={[6, 12, '#2D9CDB', '#163660']} position={[0, -0.55, 0]} />
      {nodes.map((position, index) => (
        <Float speed={1.2} floatIntensity={0.16} key={position.join('-')}>
          <mesh position={position}>
            <sphereGeometry args={[index === 2 ? 0.13 : 0.09, 24, 24]} />
            <meshStandardMaterial color={index === 2 ? '#7ECEF7' : '#2D9CDB'} roughness={0.35} />
          </mesh>
        </Float>
      ))}
      {nodes.slice(0, -1).map((position, index) => {
        const next = nodes[index + 1]
        const mid = [
          (position[0] + next[0]) / 2,
          (position[1] + next[1]) / 2,
          (position[2] + next[2]) / 2,
        ]
        const dx = next[0] - position[0]
        const dz = next[2] - position[2]
        const length = Math.sqrt(dx * dx + dz * dz)

        return (
          <mesh position={mid} rotation={[Math.PI / 2, 0, Math.atan2(dz, dx) + Math.PI / 2]} key={`${index}-road`}>
            <cylinderGeometry args={[0.018, 0.018, length, 10]} />
            <meshBasicMaterial color="#56B8F5" transparent opacity={0.42} />
          </mesh>
        )
      })}
    </group>
  )
}

function SmartCityScene() {
  return (
    <div className="scene-canvas" aria-label="Subtle smart city infrastructure scene">
      <Canvas camera={{ position: [0, 3.4, 4.6], fov: 48 }}>
        <ambientLight intensity={0.7} />
        <pointLight position={[2.5, 4, 2]} color="#56B8F5" intensity={1.8} />
        <RoadNetwork />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.35} />
      </Canvas>
    </div>
  )
}

export default SmartCityScene
