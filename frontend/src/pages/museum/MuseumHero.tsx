
import { Suspense, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { Layers3, Palette, Box } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'

// ==========================================
// 3D CERAMIC MODEL
// ==========================================

function CeramicModel() {
  const { scene } = useGLTF('/models/museum/antique-ceramic-vase-01.glb')

  const model = useMemo(() => {
    const clonedScene = scene.clone()

    // Calculate model dimensions and center
    const box = new THREE.Box3().setFromObject(clonedScene)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())

    // Reduce model size for a balanced composition
    const maxDimension = Math.max(size.x, size.y, size.z)
    const scale = 2.0 / maxDimension

    clonedScene.scale.setScalar(scale)

    // Keep the model centered
    clonedScene.position.set(
      -center.x * scale,
      -center.y * scale,
      -center.z * scale,
    )

    return clonedScene
  }, [scene])

  return <primitive object={model} />
}

// ==========================================
// 3D VIEWER
// ==========================================

function ModelViewer() {
  const { t } = useTranslation()

  return (
    <div className="relative mx-auto h-[300px] w-full max-w-[360px] sm:h-[380px] sm:max-w-[440px] lg:h-[460px] lg:max-w-[520px] xl:h-[500px]">

      {/* Animated Circular Background */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">

        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 45,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="h-[220px] w-[220px] rounded-full border border-[#D9A441]/30 sm:h-[300px] sm:w-[300px] lg:h-[360px] lg:w-[360px]"
        />

        <motion.div
          animate={{ rotate: -360 }}
          transition={{
            duration: 60,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute h-[190px] w-[190px] rounded-full border border-[#D9A441]/20 sm:h-[260px] sm:w-[260px] lg:h-[320px] lg:w-[320px]"
        />

        <div className="absolute h-[160px] w-[160px] rounded-full border border-[#D9A441]/10 sm:h-[220px] sm:w-[220px] lg:h-[280px] lg:w-[280px]" />

      </div>

      {/* Centered 3D Vase */}
      <div className="absolute inset-0 z-10">

        <Canvas
          camera={{ position: [0, 0, 6], fov: 35 }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
        >

          <ambientLight intensity={1.5} />

          <directionalLight
            position={[4, 5, 5]}
            intensity={2.5}
          />

          <directionalLight
            position={[-4, 2, -3]}
            intensity={1.5}
          />

          <Suspense fallback={null}>
            <Environment preset="studio" />
            <CeramicModel />
          </Suspense>

          <OrbitControls
            target={[0, 0, 0]}
            enablePan={false}
            enableZoom
            minDistance={4}
            maxDistance={8}
            minPolarAngle={0.5}
            maxPolarAngle={Math.PI - 0.5}
            autoRotate
            autoRotateSpeed={0.6}
            enableDamping
            dampingFactor={0.05}
          />

        </Canvas>

      </div>

      {/* 360 Degree Label */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 text-center text-[8px] tracking-[0.2em] text-white/40 sm:bottom-3 sm:text-[9px] lg:bottom-4">
        {t('museumPage.viewerLabel')}
      </div>

    </div>
  )
}

// ==========================================
// MUSEUM HERO
// ==========================================

export default function MuseumHero() {
  const { t } = useTranslation()

  return (
    <section className="relative flex min-h-[calc(100svh-80px)] items-center overflow-hidden bg-[#0B1F33] text-white">

      {/* Background Atmosphere */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,rgba(45,88,120,0.35),transparent_55%)]" />

      {/* Hero Container */}
      <div className="relative mx-auto flex w-full max-w-[1440px] items-center px-5 py-8 sm:px-10 sm:py-10 lg:min-h-[calc(100svh-80px)] lg:px-16 lg:py-12">

        {/* Main Layout */}
        <div className="grid w-full items-center gap-5 sm:gap-8 lg:grid-cols-2 lg:gap-12">

          {/* 3D MODEL */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="relative order-1 mx-auto w-full lg:order-2"
          >
            <ModelViewer />
          </motion.div>

          {/* CONTENT */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-20 order-2 mx-auto w-full max-w-[680px] text-center lg:order-1 lg:text-left"
          >

            {/* Eyebrow */}
            <div className="mb-4 flex items-center justify-center sm:mb-6 lg:justify-start">

              <span className="text-[10px] font-semibold tracking-[0.2em] text-[#D9A441] sm:text-xs sm:tracking-[0.24em]">
                {t('museumPage.heroEyebrow')}
              </span>

            </div>

            {/* Heading */}
            <h1 className="font-serif text-3xl leading-[1.15] tracking-tight text-[#F5F2E9] sm:text-5xl md:text-6xl lg:text-[68px]">

              {t('museumPage.heroTitleLineOne')}

              <br />

              <span className="text-[#F5F2E9]">
                {t('museumPage.heroTitleLineTwo')}
              </span>

            </h1>

            {/* Description */}
            <p className="mx-auto mt-4 max-w-[520px] text-sm leading-7 text-[#B7C7D7] sm:mt-6 sm:text-base sm:leading-8 lg:mx-0">
              {t('museumPage.heroDescription')}
            </p>

            {/* Buttons */}
            <div className="mt-5 flex w-full flex-row justify-center gap-3 sm:mt-7 sm:gap-4 lg:justify-start">

              <Link
                to="/heritage"
                className="flex flex-1 items-center justify-center rounded-lg bg-[#D9A441] px-3 py-3.5 text-center text-xs font-semibold text-white transition-all duration-300 hover:bg-[#E7B85D] sm:flex-none sm:px-6 sm:py-4 sm:text-sm"
              >
                {t('museumPage.enterMuseumButton')}
              </Link>

              <Link
                to="/design-studio"
                className="flex flex-1 items-center justify-center rounded-lg border border-[#D9A441]/60 px-3 py-3.5 text-center text-xs font-medium text-[#F5F2E9] transition-all duration-300 hover:bg-[#D9A441]/10 sm:flex-none sm:px-6 sm:py-4 sm:text-sm"
              >
                {t('museumPage.designStudioButton')}
              </Link>

            </div>

            {/* Feature Strip */}
            <div className="mt-6 border-t border-white/10 pt-4 sm:mt-8 sm:pt-5">

              <div className="grid grid-cols-1 gap-3 text-left sm:grid-cols-3 sm:gap-3 lg:gap-4">

                {/* Feature 1 */}
                <div className="flex items-center justify-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:flex-col sm:items-center sm:justify-center sm:gap-2 sm:p-3 lg:flex-row lg:items-start lg:justify-start lg:gap-3 lg:border-0 lg:bg-transparent lg:p-0">

                  <Box
                    className="mt-1 shrink-0 text-[#D9A441]"
                    size={18}
                  />

                  <div>
                    <p className="text-xs font-semibold leading-5 text-white sm:text-xs">
                      {t('museumPage.feature3dTitle')}
                    </p>

                    <p className="mt-0.5 text-[11px] leading-5 text-white/55 sm:text-[10px] sm:leading-5">
                      {t('museumPage.feature3dDescription')}
                    </p>
                  </div>

                </div>

                {/* Feature 2 */}
                <div className="flex items-center justify-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:flex-col sm:items-center sm:justify-center sm:gap-2 sm:p-3 lg:flex-row lg:items-start lg:justify-start lg:gap-3 lg:border-0 lg:bg-transparent lg:p-0">

                  <Layers3
                    className="mt-1 shrink-0 text-[#D9A441]"
                    size={18}
                  />

                  <div>
                    <p className="text-xs font-semibold leading-5 text-white sm:text-xs">
                      {t('museumPage.featureStoriesTitle')}
                    </p>

                    <p className="mt-0.5 text-[11px] leading-5 text-white/55 sm:text-[10px] sm:leading-5">
                      {t('museumPage.featureStoriesDescription')}
                    </p>
                  </div>

                </div>

                {/* Feature 3 */}
                <div className="flex items-center justify-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:flex-col sm:items-center sm:justify-center sm:gap-2 sm:p-3 lg:flex-row lg:items-start lg:justify-start lg:gap-3 lg:border-0 lg:bg-transparent lg:p-0">

                  <Palette
                    className="mt-1 shrink-0 text-[#D9A441]"
                    size={18}
                  />

                  <div>
                    <p className="text-xs font-semibold leading-5 text-white sm:text-xs">
                      {t('museumPage.featureAiTitle')}
                    </p>

                    <p className="mt-0.5 text-[11px] leading-5 text-white/55 sm:text-[10px] sm:leading-5">
                      {t('museumPage.featureAiDescription')}
                    </p>
                  </div>

                </div>

              </div>

            </div>

          </motion.div>

        </div>

        {/* Scroll Indicator */}
        <div className="pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-white/50 lg:flex">

          <div className="flex h-8 w-6 items-center justify-center rounded-full border border-white/30">
            <div className="h-2 w-1 animate-bounce rounded-full bg-white/70" />
          </div>

          <span className="text-[10px] tracking-widest">
            {t('museumPage.scrollLabel')}
          </span>

        </div>

      </div>

    </section>
  )
}

useGLTF.preload('/models/museum/antique-ceramic-vase-01.glb')
