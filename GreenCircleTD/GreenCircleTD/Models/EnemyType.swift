//
//  EnemyType.swift
//  GreenCircleTD
//
//  Definitions for the creeps that march along the maze.
//

import CoreGraphics
import SpriteKit

enum EnemyType: String, CaseIterable {
    case grunt   // baseline
    case runner  // fast, low health
    case tank    // slow, high health
    case boss    // wave finale

    var baseColor: SKColor {
        switch self {
        case .grunt:  return SKColor(red: 0.80, green: 0.30, blue: 0.35, alpha: 1)
        case .runner: return SKColor(red: 0.95, green: 0.55, blue: 0.20, alpha: 1)
        case .tank:   return SKColor(red: 0.55, green: 0.30, blue: 0.55, alpha: 1)
        case .boss:   return SKColor(red: 0.70, green: 0.10, blue: 0.15, alpha: 1)
        }
    }

    var radius: CGFloat {
        switch self {
        case .grunt:  return 14
        case .runner: return 11
        case .tank:   return 20
        case .boss:   return 28
        }
    }

    /// Base movement speed in points/second (before wave scaling / slows).
    var baseSpeed: CGFloat {
        switch self {
        case .grunt:  return 70
        case .runner: return 120
        case .tank:   return 45
        case .boss:   return 55
        }
    }

    /// Base health before wave scaling.
    var baseHealth: CGFloat {
        switch self {
        case .grunt:  return 45
        case .runner: return 28
        case .tank:   return 140
        case .boss:   return 600
        }
    }

    /// Gold awarded when killed.
    var bounty: Int {
        switch self {
        case .grunt:  return 6
        case .runner: return 8
        case .tank:   return 14
        case .boss:   return 60
        }
    }

    /// Lives drained from the player if it reaches the exit.
    var leakDamage: Int {
        switch self {
        case .boss: return 5
        default:    return 1
        }
    }

    /// Score awarded on kill.
    var scoreValue: Int { bounty * 2 }
}
