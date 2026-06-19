//
//  ProjectileNode.swift
//  GreenCircleTD
//
//  A shot in flight. Homes toward its target enemy; on contact it applies
//  damage (and splash/slow per its source tower's stats) via a callback so the
//  scene can resolve economy and kills.
//

import SpriteKit

final class ProjectileNode: SKShapeNode {

    private weak var target: EnemyNode?
    private let speed: CGFloat
    private let stats: TowerStats
    private let color: SKColor

    /// Called on impact with the primary target. The scene resolves damage,
    /// splash and rewards.
    private let onImpact: (_ projectile: ProjectileNode, _ primary: EnemyNode) -> Void

    private(set) var isSpent = false

    init(from origin: CGPoint,
         target: EnemyNode,
         stats: TowerStats,
         color: SKColor,
         onImpact: @escaping (ProjectileNode, EnemyNode) -> Void) {
        self.target = target
        self.speed = stats.projectileSpeed
        self.stats = stats
        self.color = color
        self.onImpact = onImpact
        super.init()

        let r: CGFloat = 5
        self.path = CGPath(ellipseIn: CGRect(x: -r, y: -r, width: r * 2, height: r * 2), transform: nil)
        self.fillColor = color
        self.strokeColor = .white
        self.lineWidth = 1
        self.position = origin
        self.zPosition = 90
        self.name = "projectile"
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) not used") }

    var damage: CGFloat { stats.damage }
    var splashRadius: CGFloat { stats.splashRadius }
    var slowFactor: CGFloat { stats.slowFactor }
    var slowDuration: TimeInterval { stats.slowDuration }

    func update(deltaTime dt: TimeInterval) {
        guard !isSpent else { return }

        // If the target died or left, the shot fizzles.
        guard let target = target, !target.isDead, target.parent != nil else {
            isSpent = true
            removeFromParent()
            return
        }

        let dx = target.position.x - position.x
        let dy = target.position.y - position.y
        let dist = (dx * dx + dy * dy).squareRoot()
        let step = speed * CGFloat(dt)

        if dist <= max(step, target.type.radius) {
            // Hit.
            isSpent = true
            onImpact(self, target)
            spawnHitFlash()
            removeFromParent()
        } else {
            position.x += dx / dist * step
            position.y += dy / dist * step
        }
    }

    private func spawnHitFlash() {
        guard let scene = scene else { return }
        let flash = SKShapeNode(circleOfRadius: max(6, splashRadius > 0 ? splashRadius * 0.5 : 6))
        flash.position = position
        flash.fillColor = color.withAlphaComponent(0.5)
        flash.strokeColor = .clear
        flash.zPosition = 88
        scene.addChild(flash)
        flash.run(.sequence([
            .group([.scale(to: 1.8, duration: 0.15), .fadeOut(withDuration: 0.15)]),
            .removeFromParent()
        ]))
    }
}
