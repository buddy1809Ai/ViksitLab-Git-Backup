import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ShieldCheck, Smartphone, Globe, Flame, Award, Trophy, User, Sparkles, CheckCircle2, Atom, Beaker } from "lucide-react"

// 1. Profile Avatar & Scholar Badge Animation
function ScholarIdentity() {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const interval = setInterval(() => {
      setScale((prev) => (prev === 1 ? 1.1 : 1))
    }, 2400)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center h-full gap-3">
      <div className="relative">
        <motion.div
          className="w-20 h-20 md:w-24 md:h-24 rounded-3xl bg-gradient-to-br from-blue-600 via-cyan-400 to-indigo-600 flex items-center justify-center text-white text-3xl font-extrabold shadow-[0_0_35px_rgba(56,189,248,0.4)] border border-white/30"
          animate={{ scale }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          H
        </motion.div>
        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-400 border-2 border-[#090d16] shadow-sm animate-pulse" />
      </div>
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-cyan-300 text-xs font-mono">
        <Sparkles size={12} />
        Level 14 Scholar
      </div>
    </div>
  )
}

// 2. Weekly Activity Streak Tracker
function StreakTracker() {
  const [days, setDays] = useState([
    { day: 'M', active: true },
    { day: 'T', active: true },
    { day: 'W', active: true },
    { day: 'T', active: true },
    { day: 'F', active: true },
    { day: 'S', active: false },
    { day: 'S', active: false },
  ])

  useEffect(() => {
    const interval = setInterval(() => {
      setDays(prev => prev.map((d, i) => i === 5 ? { ...d, active: !d.active } : d))
    }, 2500)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="h-full flex flex-col items-center justify-center gap-3">
      <div className="flex items-center gap-1.5">
        {days.map((item, idx) => (
          <motion.div
            key={idx}
            className={`w-7 h-8 rounded-lg flex flex-col items-center justify-center text-[0.65rem] font-bold transition-all ${
              item.active
                ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.3)]'
                : 'bg-white/5 border border-white/10 text-slate-500'
            }`}
            animate={{ scale: item.active ? 1.05 : 1 }}
          >
            <span>{item.day}</span>
            {item.active && <span className="w-1 h-1 rounded-full bg-rose-400 mt-0.5" />}
          </motion.div>
        ))}
      </div>
      <span className="text-xs font-mono text-rose-300 flex items-center gap-1">
        <Flame size={13} className="text-rose-400" />
        5-Day Consecutive Labs
      </span>
    </div>
  )
}

// 3. Lab Accuracy Speed Indicator
function PrecisionMeter() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timeout = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(timeout)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center h-full gap-3">
      <div className="h-10 flex items-center justify-center overflow-hidden relative w-full">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loader"
              className="h-8 w-24 bg-blue-500/20 rounded-lg"
              initial={{ opacity: 0.5 }}
              animate={{ opacity: [0.4, 0.7, 0.4] }}
              exit={{ opacity: 0, y: -20, position: 'absolute' }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          ) : (
            <motion.span
              key="text"
              initial={{ y: 20, opacity: 0, filter: "blur(5px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              className="text-3xl md:text-4xl font-mono font-extrabold text-transparent bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text"
            >
              88.4%
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <span className="text-xs text-slate-400 font-medium">Average Quiz Precision</span>
      <div className="w-full max-w-[130px] h-1.5 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: loading ? 0 : "88.4%" }}
          transition={{ type: "spring", stiffness: 100, damping: 15, mass: 1 }}
        />
      </div>
    </div>
  )
}

// 4. Certified Competencies Badges
function VerifiedCredentials() {
  const [certs, setCerts] = useState([
    { id: 1, name: 'Physics Labs', active: true, icon: Atom },
    { id: 2, name: 'Chemistry Titration', active: true, icon: Beaker },
    { id: 3, name: 'Kinematics Pro', active: true, icon: Trophy }
  ])

  return (
    <div className="flex items-center justify-center h-full gap-3">
      {certs.map((cert) => (
        <motion.div
          key={cert.id}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-cyan-400/10 border border-cyan-400/25 text-cyan-300 shadow-[0_0_15px_rgba(56,189,248,0.15)]"
          whileHover={{ scale: 1.05 }}
        >
          <cert.icon size={16} className="text-cyan-400" />
          <span className="text-xs font-bold text-white whitespace-nowrap">{cert.name}</span>
          <CheckCircle2 size={13} className="text-emerald-400 ml-0.5" />
        </motion.div>
      ))}
    </div>
  )
}

// 5. Global Standing Network Pulse
function GlobalChamberStanding() {
  const [pulses] = useState([0, 1, 2, 3])

  return (
    <div className="flex flex-col items-center justify-center h-full relative">
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.3)] mb-2">
          <Trophy className="w-7 h-7" />
        </div>
        <span className="font-mono text-xl font-extrabold text-white">#4 State Tier</span>
      </div>
      {pulses.map((pulse) => (
        <motion.div
          key={pulse}
          className="absolute w-20 h-20 border border-blue-400/30 rounded-full"
          initial={{ scale: 0.6, opacity: 1 }}
          animate={{ scale: 2.8, opacity: 0 }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: pulse * 0.75,
            ease: "easeOut"
          }}
        />
      ))}
    </div>
  )
}

export function ProfileBentoSection() {
  return (
    <section className="bg-transparent py-4 flex items-center justify-center select-none">
      <div className="w-full mx-auto">

        {/* Structured Profile Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 auto-rows-[210px]">
          
          {/* 1. Academic Identity - Tall (2x2) */}
          <motion.div
            className="md:col-span-2 md:row-span-2 bg-[#0a0d16]/90 border border-white/[0.08] rounded-2xl p-6 flex flex-col hover:border-cyan-400/30 transition-colors cursor-pointer overflow-hidden shadow-lg"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.01 }}
          >
            <div className="flex-1">
              <ScholarIdentity />
            </div>
            <div className="mt-4 border-t border-white/[0.06] pt-3">
              <h3 className="font-display text-lg text-white font-bold">Himesh Gaikwad</h3>
              <p className="text-slate-400 text-xs mt-0.5 font-mono">ID: VK-2026-881 · Class 12 Science</p>
              <p className="text-slate-500 text-[0.7rem] mt-0.5">St. Xavier's Academic · Virtual Lab Fellow</p>
            </div>
          </motion.div>

          {/* 2. Streak - Standard (2x1) */}
          <motion.div
            className="md:col-span-2 bg-[#0a0d16]/90 border border-white/[0.08] rounded-2xl p-5 flex flex-col hover:border-rose-400/30 transition-colors cursor-pointer overflow-hidden shadow-lg"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            whileHover={{ scale: 0.99 }}
          >
            <div className="flex-1">
              <StreakTracker />
            </div>
            <div className="mt-2 border-t border-white/[0.06] pt-2 flex justify-between items-center">
              <div>
                <h3 className="font-display text-sm text-white font-bold">Consistency Rhythm</h3>
                <p className="text-slate-400 text-[0.7rem]">Top 5% active students this month</p>
              </div>
            </div>
          </motion.div>

          {/* 3. Global Standing - Tall (2x2) */}
          <motion.div
            className="md:col-span-2 md:row-span-2 bg-[#0a0d16]/90 border border-white/[0.08] rounded-2xl p-6 flex flex-col hover:border-amber-400/30 transition-colors cursor-pointer overflow-hidden shadow-lg"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            whileHover={{ scale: 1.01 }}
          >
            <div className="flex-1 flex items-center justify-center">
              <div className="relative">
                <GlobalChamberStanding />
              </div>
            </div>
            <div className="mt-auto relative z-20 bg-[#0e1322]/80 backdrop-blur-sm rounded-xl p-3 border border-white/[0.06]">
              <h3 className="font-display text-sm text-white flex items-center gap-2 font-bold">
                <Globe className="w-4 h-4 text-cyan-400" />
                Global Ranking
              </h3>
              <p className="text-slate-400 text-[0.7rem] mt-0.5">2,480 XP Points · 98th Percentile in State</p>
            </div>
          </motion.div>

          {/* 4. Precision Speed - Standard (2x1) */}
          <motion.div
            className="md:col-span-2 bg-[#0a0d16]/90 border border-white/[0.08] rounded-2xl p-5 flex flex-col hover:border-blue-400/30 transition-colors cursor-pointer overflow-hidden shadow-lg"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            whileHover={{ scale: 0.99 }}
          >
            <div className="flex-1">
              <PrecisionMeter />
            </div>
            <div className="mt-2 border-t border-white/[0.06] pt-2">
              <h3 className="font-display text-sm text-white font-bold">Lab Accuracy</h3>
              <p className="text-slate-400 text-[0.7rem]">Calculated across 18 completed experiments</p>
            </div>
          </motion.div>

          {/* 5. Verified Credentials - Wide (3x1) */}
          <motion.div
            className="md:col-span-3 bg-[#0a0d16]/90 border border-white/[0.08] rounded-2xl p-5 flex flex-col hover:border-cyan-400/30 transition-colors cursor-pointer overflow-hidden shadow-lg"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 0.99 }}
          >
            <div className="flex-1 flex items-center justify-center">
              <VerifiedCredentials />
            </div>
            <div className="mt-2 border-t border-white/[0.06] pt-2">
              <h3 className="font-display text-sm text-white flex items-center gap-2 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Verified Competency Badges
              </h3>
              <p className="text-slate-400 text-[0.7rem] mt-0.5">Digitally signed skill certificates issued by ViksitLab</p>
            </div>
          </motion.div>

          {/* 6. Multi-Device WebGL Sync - Wide (3x1) */}
          <motion.div
            className="md:col-span-3 bg-[#0a0d16]/90 border border-white/[0.08] rounded-2xl p-5 flex flex-col hover:border-blue-400/30 transition-colors cursor-pointer overflow-hidden shadow-lg"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 0.99 }}
          >
            <div className="flex-1 flex items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shadow-sm">
                <Smartphone className="w-6 h-6" />
              </div>
              <div className="text-left">
                <span className="text-xs font-bold text-white block">Desktop & Mobile Ready</span>
                <span className="text-[0.65rem] text-slate-400 block mt-0.5 font-mono">Synced: WebGL 3D · AR WebXR · Cloud States</span>
              </div>
            </div>
            <div className="mt-2 border-t border-white/[0.06] pt-2">
              <h3 className="font-display text-sm text-white font-bold">Chamber Multi-Platform Sync</h3>
              <p className="text-slate-400 text-[0.7rem] mt-0.5">Continuous session persistence across desktop and mobile AR</p>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}

export default function BentoGrid01() {
  return <ProfileBentoSection />
}
