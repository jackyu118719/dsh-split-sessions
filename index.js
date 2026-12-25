/**
 * Host half of the split-sessions bundle. Alongside the split page (whose
 * behaviour is all in the browser half), this entry samples local performance
 * metrics once a second and exposes the latest snapshot as a tiny JSON route
 * for the integrated system-monitor widgets. Everything here is local: no
 * network requests are made by this file.
 */
import os from 'node:os'
import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const ROUTE_PATH = '/api/split-sessions/system-monitor'
const SAMPLE_INTERVAL_MS = 1000
const MAX_BUFFER = 1024 * 1024

/** This Host plugin needs the Web server route registry. */
export const inject = ['webServer']

const round = (value, digits = 1) => {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

const asPercent = (part, total) => {
  if (!(total > 0)) return null
  return Math.min(100, Math.max(0, (part / total) * 100))
}

/** One cheap aggregate CPU snapshot from Node's documented os.cpus() counters. */
function cpuSnapshot() {
  const cpus = os.cpus()
  let idle = 0
  let total = 0
  for (const cpu of cpus) {
    const times = cpu.times
    for (const key of Object.keys(times)) {
      const value = times[key]
      if (typeof value === 'number') total += value
    }
    idle += times.idle ?? 0
  }
  return { idle, total, cores: cpus.length }
}

function cpuUsage(previous, current) {
  const total = current.total - previous.total
  const idle = current.idle - previous.idle
  if (!(total > 0)) return null
  return Math.min(100, Math.max(0, (1 - idle / total) * 100))
}

/**
 * Match the "Memory Used" headline shown by macOS Activity Monitor: total RAM
 * minus `Pages free` and the reclaimable file-backed cache. This is the value
 * that agrees with Activity Monitor's memory tab to rounding (for example
 * 10.86 GB of 24 GB); it avoids treating the OS file cache as occupied memory.
 * If vm_stat is unavailable, fall back to Node's os.freemem().
 */
async function readMemory() {
  const totalBytes = os.totalmem()
  let usedBytes = totalBytes - os.freemem()

  if (process.platform === 'darwin') {
    try {
      const { stdout } = await execFileAsync('/usr/bin/vm_stat', [], { timeout: 1500, maxBuffer: MAX_BUFFER })
      const pageSize = Number((/page size of (\d+) bytes/i.exec(stdout) ?? [])[1]) || 4096
      const pages = new Map()
      for (const line of stdout.split('\n')) {
        const match = /^([^:]+):\s+([\d,]+)\.?\s*$/.exec(line)
        if (match === null) continue
        const value = Number(match[2].replaceAll(',', ''))
        if (Number.isFinite(value)) pages.set(match[1].trim().toLowerCase(), value)
      }
      const count = (name) => pages.get(name) ?? 0
      const totalPages = Math.floor(totalBytes / pageSize)
      const usedPages = pages.has('file-backed pages')
        ? totalPages - count('pages free') - count('file-backed pages')
        : count('pages active') + count('pages wired down')
          + count('pages occupied by compressor') - count('pages purgeable')
      if (usedPages > 0) usedBytes = Math.min(totalBytes, usedPages * pageSize)
    } catch (_error) {
      // Keep the os.freemem() fallback.
    }
  }

  usedBytes = Math.max(0, Math.min(totalBytes, usedBytes))
  return {
    percent: asPercent(usedBytes, totalBytes),
    usedBytes: Math.round(usedBytes),
    totalBytes,
  }
}

/**
 * Sum the cumulative bytes over real network interfaces. Each `<Link#N>` row
 * ends with (Ipkts, Ierrs, Ibytes, Opkts, Oerrs, Obytes, Coll), so parse from
 * the right and ignore the per-address duplicate rows. Loopback is excluded.
 */
async function readNetworkTotals() {
  if (process.platform !== 'darwin') return null
  const { stdout } = await execFileAsync('/usr/sbin/netstat', ['-ibn'], { timeout: 1500, maxBuffer: MAX_BUFFER })
  let rx = 0
  for (const line of stdout.split('\n').slice(1)) {
    const cells = line.trim().split(/\s+/)
    const link = cells.findIndex(cell => cell.startsWith('<Link#'))
    if (link < 0) continue
    if (cells[0].replace(/\*$/, '') === 'lo0') continue
    const numbers = cells.slice(-7).map(Number)
    if (numbers.length !== 7 || numbers.some(value => !Number.isFinite(value))) continue
    rx += numbers[2]
  }
  return { rx }
}

/**
 * Every connected volume, not just the boot filesystem. On macOS `/Volumes`
 * contains the boot volume's friendly-name symlink (Macintosh HD) plus any
 * internal, external or network volumes currently mounted for the user;
 * hidden system subvolumes are excluded automatically. Re-read every sample
 * so a volume plugged in later appears without a restart.
 */
function readDisks() {
  const disks = []
  if (process.platform === 'darwin') {
    try {
      for (const name of fs.readdirSync('/Volumes')) {
        if (name.startsWith('.')) continue
        const mountPath = path.join('/Volumes', name)
        try {
          if (!fs.statSync(mountPath).isDirectory()) continue
          const stats = fs.statfsSync(mountPath)
          const totalBytes = stats.blocks * stats.bsize
          if (!(totalBytes > 0)) continue
          const usedBytes = Math.max(0, totalBytes - stats.bavail * stats.bsize)
          let system = false
          try { system = fs.realpathSync(mountPath) === '/' } catch (_error) {}
          disks.push({
            name,
            path: mountPath,
            system,
            percent: asPercent(usedBytes, totalBytes),
            usedBytes: Math.round(usedBytes),
            totalBytes: Math.round(totalBytes),
          })
        } catch (_error) {
          // A volume can disappear between readdir and statfs; skip it.
        }
      }
    } catch (_error) {
      // Fall through to the root filesystem fallback.
    }
  }
  if (disks.length === 0) {
    try {
      const stats = fs.statfsSync('/')
      const totalBytes = stats.blocks * stats.bsize
      const usedBytes = Math.max(0, totalBytes - stats.bavail * stats.bsize)
      disks.push({
        name: '/',
        path: '/',
        system: true,
        percent: asPercent(usedBytes, totalBytes),
        usedBytes: Math.round(usedBytes),
        totalBytes: Math.round(totalBytes),
      })
    } catch (_error) {
      // No disk information available this sample.
    }
  }
  disks.sort((a, b) => Number(b.system) - Number(a.system) || a.name.localeCompare(b.name))
  return disks
}

/** Register the sampler and the small read-only JSON route for its latest snapshot. */
export function apply(ctx) {
  let stopped = false
  let timer = 0
  let previousCpu = null
  let previousNetwork = null
  let latest = { ok: false, waiting: true, sampledAt: Date.now() }

  const collect = async () => {
    const sampledAt = Date.now()
    const currentCpu = cpuSnapshot()
    const cpuPercent = previousCpu === null ? null : cpuUsage(previousCpu, currentCpu)
    previousCpu = currentCpu

    const [memory, network] = await Promise.all([
      readMemory().catch(() => ({ percent: null, usedBytes: null, totalBytes: os.totalmem() })),
      readNetworkTotals().catch(() => null),
    ])

    let downBytesPerSec = null
    if (network !== null) {
      if (previousNetwork !== null) {
        const seconds = (sampledAt - previousNetwork.at) / 1000
        if (seconds > 0) {
          downBytesPerSec = Math.max(0, (network.rx - previousNetwork.rx) / seconds)
        }
      }
      previousNetwork = { ...network, at: sampledAt }
    }
    const disks = readDisks()

    latest = {
      ok: true,
      sampledAt,
      cpu: { percent: cpuPercent === null ? null : round(cpuPercent, 1), cores: currentCpu.cores },
      memory: {
        percent: memory.percent === null ? null : round(memory.percent, 1),
        usedBytes: memory.usedBytes,
        totalBytes: memory.totalBytes,
      },
      network: {
        downBytesPerSec: downBytesPerSec === null ? null : Math.round(downBytesPerSec),
      },
      disks: disks.map(disk => ({
        name: disk.name,
        path: disk.path,
        system: disk.system,
        percent: disk.percent === null ? null : round(disk.percent, 1),
        usedBytes: disk.usedBytes,
        totalBytes: disk.totalBytes,
      })),
      load1: round(os.loadavg()[0] ?? 0, 2),
      uptimeSec: Math.round(os.uptime()),
    }
  }

  ctx.effect(() => {
    const loop = async () => {
      if (stopped) return
      try {
        await collect()
      } catch (error) {
        latest = { ok: false, sampledAt: Date.now(), error: String(error instanceof Error ? error.message : error) }
      }
      if (!stopped) timer = setTimeout(loop, SAMPLE_INTERVAL_MS)
    }
    void loop()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, 'system-monitor: sampler')

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE_PATH,
    auth: 'required',
    handler(req, res) {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.statusCode = 405
        res.setHeader('Allow', 'GET, HEAD')
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ ok: false, error: 'method-not-allowed' }))
        return
      }
      res.statusCode = 200
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      if (req.method === 'HEAD') {
        res.end()
        return
      }
      res.end(JSON.stringify(latest))
    },
  }), 'system-monitor: route')
}
