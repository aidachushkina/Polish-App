//
//  WaveManager.swift
//  GreenCircleTD
//
//  Drives wave pacing: it converts the declarative `Wave` data into a timed
//  stream of spawn requests. The scene polls it each frame and is told when to
//  spawn an enemy and when a wave/level is complete.
//

import Foundation

final class WaveManager {

    private let waves: [Wave]
    private(set) var currentWaveIndex = -1

    /// Pending spawns for the active wave: (type, healthMultiplier, fireTime).
    private var queue: [(type: EnemyType, hp: CGFloat, at: TimeInterval)] = []
    private var clock: TimeInterval = 0
    private var spawnCursor = 0

    /// Enemies spawned so far in the current wave (for completion checks).
    private(set) var spawnedThisWave = 0

    private(set) var isWaveActive = false

    var totalWaves: Int { waves.count }
    var isLastWave: Bool { currentWaveIndex >= waves.count - 1 }

    /// Emits an enemy to spawn.
    var onSpawn: ((_ type: EnemyType, _ healthMultiplier: CGFloat) -> Void)?

    init(waves: [Wave]) {
        self.waves = waves
    }

    /// Begin the next wave. Returns false if there are no more waves.
    @discardableResult
    func startNextWave() -> Bool {
        guard currentWaveIndex < waves.count - 1, !isWaveActive else { return false }
        currentWaveIndex += 1
        let wave = waves[currentWaveIndex]

        // Flatten groups into individually-timed spawns.
        queue.removeAll()
        var t: TimeInterval = 0
        for group in wave.groups {
            for _ in 0..<group.count {
                queue.append((group.type, wave.healthMultiplier, t))
                t += group.spacing
            }
            t += 0.8   // brief gap between groups
        }
        clock = 0
        spawnCursor = 0
        spawnedThisWave = 0
        isWaveActive = true
        return true
    }

    /// Advance time and dispatch any spawns that are now due.
    func update(deltaTime dt: TimeInterval) {
        guard isWaveActive else { return }
        clock += dt
        while spawnCursor < queue.count && queue[spawnCursor].at <= clock {
            let s = queue[spawnCursor]
            onSpawn?(s.type, s.hp)
            spawnedThisWave += 1
            spawnCursor += 1
        }
    }

    /// True once every enemy in the active wave has been spawned.
    var didFinishSpawning: Bool { spawnCursor >= queue.count }

    /// Mark the active wave finished (called by the scene once the field is clear).
    func completeWave() {
        isWaveActive = false
    }

    var hasMoreWaves: Bool { currentWaveIndex < waves.count - 1 }
}
