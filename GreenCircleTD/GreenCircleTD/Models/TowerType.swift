//
//  TowerType.swift
//  GreenCircleTD
//
//  Definitions for the buildable towers. Green Circle TD's signature unit is
//  the "Green Circle" — a cheap, reliable starter tower. Other towers offer
//  specialised behaviour (splash, slow, long range).
//

import CoreGraphics
import SpriteKit

/// The four tower families the player can build.
enum TowerType: String, CaseIterable {
    case greenCircle   // balanced single-target starter
    case arrow         // fast firing, low damage
    case cannon        // slow, area-of-effect splash
    case frost         // slows enemies on hit

    var displayName: String {
        switch self {
        case .greenCircle: return "Green Circle"
        case .arrow:       return "Arrow"
        case .cannon:      return "Cannon"
        case .frost:       return "Frost"
        }
    }

    /// Short letter shown on the tower body.
    var glyph: String {
        switch self {
        case .greenCircle: return "G"
        case .arrow:       return "A"
        case .cannon:      return "C"
        case .frost:       return "F"
        }
    }

    var baseColor: SKColor {
        switch self {
        case .greenCircle: return SKColor(red: 0.30, green: 0.85, blue: 0.45, alpha: 1)
        case .arrow:       return SKColor(red: 0.95, green: 0.80, blue: 0.25, alpha: 1)
        case .cannon:      return SKColor(red: 0.85, green: 0.45, blue: 0.30, alpha: 1)
        case .frost:       return SKColor(red: 0.40, green: 0.75, blue: 0.95, alpha: 1)
        }
    }

    /// Cost to place the tower at level 1.
    var buildCost: Int {
        switch self {
        case .greenCircle: return 40
        case .arrow:       return 55
        case .cannon:      return 80
        case .frost:       return 70
        }
    }

    /// Per-level stats. `level` is 1-based (1...maxLevel).
    func stats(at level: Int) -> TowerStats {
        let l = max(1, min(level, maxLevel))
        let scale = CGFloat(l)
        switch self {
        case .greenCircle:
            return TowerStats(damage: 12 * scale,
                              range: 120 + 12 * scale,
                              fireInterval: 0.85,
                              splashRadius: 0,
                              slowFactor: 0,
                              slowDuration: 0,
                              projectileSpeed: 520)
        case .arrow:
            return TowerStats(damage: 7 * scale,
                              range: 150 + 14 * scale,
                              fireInterval: 0.35,
                              splashRadius: 0,
                              slowFactor: 0,
                              slowDuration: 0,
                              projectileSpeed: 700)
        case .cannon:
            return TowerStats(damage: 22 * scale,
                              range: 110 + 10 * scale,
                              fireInterval: 1.4,
                              splashRadius: 70,
                              slowFactor: 0,
                              slowDuration: 0,
                              projectileSpeed: 380)
        case .frost:
            return TowerStats(damage: 6 * scale,
                              range: 130 + 10 * scale,
                              fireInterval: 0.9,
                              splashRadius: 0,
                              slowFactor: 0.45,
                              slowDuration: 1.6,
                              projectileSpeed: 460)
        }
    }

    /// Cost to upgrade *to* the given level (level must be > 1).
    func upgradeCost(toLevel level: Int) -> Int {
        Int(Double(buildCost) * 0.8 * Double(level))
    }

    /// Maximum upgrade level for every tower.
    var maxLevel: Int { 4 }
}

/// Concrete numeric stats resolved for a tower at a given level.
struct TowerStats {
    let damage: CGFloat
    let range: CGFloat
    let fireInterval: TimeInterval
    let splashRadius: CGFloat
    let slowFactor: CGFloat       // 0...1, fraction of speed removed
    let slowDuration: TimeInterval
    let projectileSpeed: CGFloat
}
