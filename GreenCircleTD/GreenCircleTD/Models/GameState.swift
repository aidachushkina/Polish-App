//
//  GameState.swift
//  GreenCircleTD
//
//  Central, observable model for a single match: economy, lives, score and
//  wave progression. Kept free of SpriteKit so it can be unit-tested.
//

import Foundation

/// High-level status of a match.
enum MatchStatus {
    case playing
    case won
    case lost
}

/// Holds everything that defines the player's progress within one game.
final class GameState {

    // MARK: - Tunable starting values

    static let startingGold = 120
    static let startingLives = 20

    // MARK: - Live values

    private(set) var gold: Int
    private(set) var lives: Int
    private(set) var score: Int = 0

    /// 0-based index of the wave currently in progress (or about to start).
    private(set) var waveIndex: Int = 0

    /// Total number of waves in the level.
    let totalWaves: Int

    private(set) var status: MatchStatus = .playing

    /// Fired whenever gold, lives, score or wave changes so the HUD can refresh.
    var onChange: (() -> Void)?

    /// Fired when the match ends. `true` if the player won.
    var onGameOver: ((_ won: Bool) -> Void)?

    init(totalWaves: Int) {
        self.totalWaves = totalWaves
        self.gold = GameState.startingGold
        self.lives = GameState.startingLives
    }

    // MARK: - Economy

    /// Returns true and deducts gold if the player can afford `amount`.
    @discardableResult
    func spend(_ amount: Int) -> Bool {
        guard amount <= gold else { return false }
        gold -= amount
        notify()
        return true
    }

    func earn(_ amount: Int) {
        gold += amount
        notify()
    }

    func canAfford(_ amount: Int) -> Bool { amount <= gold }

    // MARK: - Scoring & lives

    func addScore(_ amount: Int) {
        score += amount
        notify()
    }

    /// Called when an enemy leaks past the maze. Ends the game at zero lives.
    func loseLife(_ amount: Int = 1) {
        guard status == .playing else { return }
        lives = max(0, lives - amount)
        notify()
        if lives == 0 {
            status = .lost
            onGameOver?(false)
        }
    }

    // MARK: - Wave progression

    func advanceWave() {
        waveIndex += 1
        notify()
    }

    /// Call after the final wave is cleared while still alive.
    func declareVictory() {
        guard status == .playing else { return }
        status = .won
        // Bonus for surviving lives.
        score += lives * 25
        onGameOver?(true)
    }

    private func notify() { onChange?() }
}
