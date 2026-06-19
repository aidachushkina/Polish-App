//
//  Wave.swift
//  GreenCircleTD
//
//  Data describing the composition of each enemy wave, plus a generator that
//  produces a full level of escalating difficulty.
//

import Foundation
import CoreGraphics

/// A single contiguous group of identical enemies within a wave.
struct EnemyGroup {
    let type: EnemyType
    let count: Int
    let spacing: TimeInterval   // seconds between spawns within the group
}

/// One wave = an ordered list of groups plus a health multiplier.
struct Wave {
    let groups: [EnemyGroup]

    /// Multiplier applied to every enemy's base health (scales with wave index).
    let healthMultiplier: CGFloat

    var totalEnemies: Int { groups.reduce(0) { $0 + $1.count } }
}

enum LevelFactory {

    /// Builds a campaign of `count` waves with smooth difficulty scaling and a
    /// boss every fifth wave.
    static func makeWaves(count: Int = 20) -> [Wave] {
        var waves: [Wave] = []
        for i in 0..<count {
            let n = i + 1
            let hp = 1.0 + CGFloat(i) * 0.35
            var groups: [EnemyGroup] = []

            // Core grunts grow with the wave number.
            groups.append(EnemyGroup(type: .grunt,
                                     count: 6 + n,
                                     spacing: 0.7))

            // Runners join from wave 3.
            if n >= 3 {
                groups.append(EnemyGroup(type: .runner,
                                         count: 3 + n / 2,
                                         spacing: 0.45))
            }

            // Tanks join from wave 5.
            if n >= 5 {
                groups.append(EnemyGroup(type: .tank,
                                         count: 1 + n / 4,
                                         spacing: 1.1))
            }

            // Boss every 5th wave.
            if n % 5 == 0 {
                groups.append(EnemyGroup(type: .boss, count: n / 5, spacing: 2.0))
            }

            waves.append(Wave(groups: groups, healthMultiplier: hp))
        }
        return waves
    }
}
