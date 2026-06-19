//
//  TowerNode.swift
//  GreenCircleTD
//
//  A placed tower. Owns its level, resolves stats on demand, tracks its fire
//  cooldown and acquires targets. Firing itself (spawning projectiles) is
//  delegated to the scene so projectiles live in the world, not the tower.
//

import SpriteKit

final class TowerNode: SKShapeNode {

    let type: TowerType
    private(set) var level = 1

    private var cooldown: TimeInterval = 0

    private let body = SKShapeNode()
    private let label = SKLabelNode(fontNamed: "AvenirNext-Bold")
    private let rangeIndicator = SKShapeNode()

    /// The platform index this tower occupies (so the scene can free it on sell).
    let platformIndex: Int

    var stats: TowerStats { type.stats(at: level) }
    var isMaxLevel: Bool { level >= type.maxLevel }

    init(type: TowerType, platformIndex: Int) {
        self.type = type
        self.platformIndex = platformIndex
        super.init()

        self.zPosition = 70
        self.name = "tower"

        // Base ring.
        let r: CGFloat = 20
        self.path = CGPath(ellipseIn: CGRect(x: -r, y: -r, width: r * 2, height: r * 2), transform: nil)
        self.fillColor = SKColor(white: 0.12, alpha: 1)
        self.strokeColor = type.baseColor
        self.lineWidth = 3

        // Inner body that rotates toward targets.
        let br: CGFloat = 12
        body.path = CGPath(roundedRect: CGRect(x: -br, y: -br * 0.6, width: br * 2, height: br * 1.2),
                           cornerWidth: 3, cornerHeight: 3, transform: nil)
        body.fillColor = type.baseColor
        body.strokeColor = .black
        body.lineWidth = 1
        body.zPosition = 1
        addChild(body)

        label.text = type.glyph
        label.fontSize = 14
        label.verticalAlignmentMode = .center
        label.fontColor = .black
        label.zPosition = 2
        addChild(label)

        // Range circle, hidden until selected.
        rangeIndicator.strokeColor = type.baseColor.withAlphaComponent(0.5)
        rangeIndicator.fillColor = type.baseColor.withAlphaComponent(0.08)
        rangeIndicator.lineWidth = 1.5
        rangeIndicator.zPosition = -1
        rangeIndicator.isHidden = true
        addChild(rangeIndicator)
        refreshRangeIndicator()
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) not used") }

    private func refreshRangeIndicator() {
        let range = stats.range
        rangeIndicator.path = CGPath(ellipseIn: CGRect(x: -range, y: -range,
                                                       width: range * 2, height: range * 2),
                                     transform: nil)
    }

    func setSelected(_ selected: Bool) {
        rangeIndicator.isHidden = !selected
    }

    /// Apply an upgrade, returning false if already maxed.
    @discardableResult
    func upgrade() -> Bool {
        guard !isMaxLevel else { return false }
        level += 1
        refreshRangeIndicator()
        // Brighten the body slightly each level.
        body.fillColor = type.baseColor.blended(with: .white, fraction: CGFloat(level - 1) * 0.12)
        let pop = SKAction.sequence([.scale(to: 1.25, duration: 0.08), .scale(to: 1.0, duration: 0.12)])
        run(pop)
        return true
    }

    // MARK: - Targeting

    /// Reduce cooldown; returns the chosen target if ready to fire, else nil.
    func tick(deltaTime dt: TimeInterval, enemies: [EnemyNode]) -> EnemyNode? {
        if cooldown > 0 { cooldown -= dt }

        // Always rotate toward the current best target for visual feedback.
        guard let target = bestTarget(among: enemies) else { return nil }
        aim(at: target)

        guard cooldown <= 0 else { return nil }
        cooldown = stats.fireInterval
        return target
    }

    /// Choose the enemy in range that is furthest along the path (highest leak
    /// threat). We approximate "furthest along" with whichever enemy we can hit
    /// that has progressed most — here simply the first in range, since the
    /// scene keeps the enemy array in spawn/advance order.
    private func bestTarget(among enemies: [EnemyNode]) -> EnemyNode? {
        let range2 = stats.range * stats.range
        var best: EnemyNode?
        for e in enemies where !e.isDead {
            let dx = e.position.x - position.x
            let dy = e.position.y - position.y
            if dx * dx + dy * dy <= range2 {
                best = e   // later entries are further along; keep the last in range
            }
        }
        return best
    }

    private func aim(at target: EnemyNode) {
        let dx = target.position.x - position.x
        let dy = target.position.y - position.y
        body.zRotation = atan2(dy, dx)
    }
}
