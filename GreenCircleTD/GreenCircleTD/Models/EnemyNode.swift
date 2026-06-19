//
//  EnemyNode.swift
//  GreenCircleTD
//
//  A creep travelling along the maze. Movement is driven manually each frame
//  (rather than SKActions) so towers can read live positions for targeting and
//  so frost slows can alter speed mid-path.
//

import SpriteKit

final class EnemyNode: SKShapeNode {

    let type: EnemyType
    let maxHealth: CGFloat
    private(set) var health: CGFloat

    /// Waypoints the enemy follows, in scene coordinates.
    private let waypoints: [CGPoint]
    private var targetIndex = 1

    private let baseSpeed: CGFloat

    /// Remaining time for an active slow effect, and its strength (0...1).
    private var slowRemaining: TimeInterval = 0
    private var slowFactor: CGFloat = 0

    private(set) var isDead = false
    private(set) var didLeak = false

    private let healthBar = SKShapeNode()
    private let healthBarBG = SKShapeNode()

    init(type: EnemyType, healthMultiplier: CGFloat, waypoints: [CGPoint]) {
        self.type = type
        self.maxHealth = type.baseHealth * healthMultiplier
        self.health = self.maxHealth
        self.baseSpeed = type.baseSpeed
        self.waypoints = waypoints
        super.init()

        configureShape(radius: type.radius)
        self.fillColor = type.baseColor
        self.strokeColor = .black
        self.lineWidth = 1.5
        self.position = waypoints.first ?? .zero
        self.zPosition = 50
        self.name = "enemy"

        setupHealthBar(radius: type.radius)
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) not used") }

    private func configureShape(radius r: CGFloat) {
        // Slightly rounded square gives the classic "TD creep" silhouette.
        let rect = CGRect(x: -r, y: -r, width: r * 2, height: r * 2)
        self.path = CGPath(roundedRect: rect,
                           cornerWidth: r * 0.55,
                           cornerHeight: r * 0.55,
                           transform: nil)
    }

    private func setupHealthBar(radius r: CGFloat) {
        let w: CGFloat = r * 2
        let h: CGFloat = 4
        let y = r + 6
        let bgRect = CGRect(x: -w / 2, y: y, width: w, height: h)
        healthBarBG.path = CGPath(rect: bgRect, transform: nil)
        healthBarBG.fillColor = SKColor(white: 0, alpha: 0.5)
        healthBarBG.strokeColor = .clear
        healthBarBG.zPosition = 1
        addChild(healthBarBG)

        healthBar.fillColor = SKColor(red: 0.3, green: 0.9, blue: 0.4, alpha: 1)
        healthBar.strokeColor = .clear
        healthBar.zPosition = 2
        addChild(healthBar)
        updateHealthBar()
    }

    private func updateHealthBar() {
        let r = type.radius
        let w: CGFloat = r * 2
        let h: CGFloat = 4
        let y = r + 6
        let frac = max(0, health / maxHealth)
        let rect = CGRect(x: -w / 2, y: y, width: w * frac, height: h)
        healthBar.path = CGPath(rect: rect, transform: nil)
        healthBar.fillColor = frac > 0.5
            ? SKColor(red: 0.3, green: 0.9, blue: 0.4, alpha: 1)
            : (frac > 0.25 ? SKColor.orange : SKColor.red)
    }

    // MARK: - Combat

    /// Returns true if this hit killed the enemy.
    @discardableResult
    func applyDamage(_ amount: CGFloat) -> Bool {
        guard !isDead else { return false }
        health -= amount
        updateHealthBar()
        if health <= 0 {
            isDead = true
            return true
        }
        return false
    }

    func applySlow(factor: CGFloat, duration: TimeInterval) {
        // Strongest slow wins; refresh its duration.
        if factor >= slowFactor {
            slowFactor = factor
            slowRemaining = duration
        } else if slowRemaining < duration {
            slowRemaining = duration
        }
    }

    // MARK: - Movement

    /// Advance the enemy. Sets `didLeak` once it reaches the exit.
    func update(deltaTime dt: TimeInterval) {
        guard !isDead, targetIndex < waypoints.count else { return }

        var speed = baseSpeed
        if slowRemaining > 0 {
            slowRemaining -= dt
            speed *= (1 - slowFactor)
            if slowRemaining <= 0 { slowFactor = 0 }
            fillColor = type.baseColor.blended(with: .cyan, fraction: 0.4)
        } else {
            fillColor = type.baseColor
        }

        var remaining = speed * CGFloat(dt)
        while remaining > 0 && targetIndex < waypoints.count {
            let target = waypoints[targetIndex]
            let dx = target.x - position.x
            let dy = target.y - position.y
            let dist = (dx * dx + dy * dy).squareRoot()
            if dist <= remaining {
                position = target
                remaining -= dist
                targetIndex += 1
            } else {
                position.x += dx / dist * remaining
                position.y += dy / dist * remaining
                remaining = 0
            }
        }

        if targetIndex >= waypoints.count {
            didLeak = true
        }
    }
}
