//
//  GameScene.swift
//  GreenCircleTD
//
//  The playable match. Renders the maze, manages towers/enemies/projectiles,
//  runs the per-frame simulation and hosts the HUD.
//

import SpriteKit

final class GameScene: SKScene {

    // MARK: - Model

    private let map = GameMap.classic
    private let gameState: GameState
    private let waveManager: WaveManager

    private var pathPoints: [CGPoint] = []
    private var platformPositions: [CGPoint] = []

    // MARK: - Entities

    private var enemies: [EnemyNode] = []
    private var projectiles: [ProjectileNode] = []
    private var towersByPlatform: [Int: TowerNode] = [:]
    private var platformNodes: [Int: SKShapeNode] = [:]

    // MARK: - Interaction state

    private var selectedTowerType: TowerType = .greenCircle
    private var selectedTower: TowerNode?

    // MARK: - HUD

    private let worldLayer = SKNode()
    private let hudLayer = SKNode()
    private let goldLabel = SKLabelNode(fontNamed: Theme.fontBold)
    private let livesLabel = SKLabelNode(fontNamed: Theme.fontBold)
    private let waveLabel = SKLabelNode(fontNamed: Theme.fontBold)
    private let scoreLabel = SKLabelNode(fontNamed: Theme.fontRegular)
    private var towerButtons: [TowerType: HUDButton] = [:]
    private var startWaveButton: HUDButton!
    private var towerActionPanel: SKNode?

    private var lastUpdateTime: TimeInterval = 0
    private var isGameOver = false

    // MARK: - Init

    init(size: CGSize) {
        let waves = LevelFactory.makeWaves(count: 20)
        self.gameState = GameState(totalWaves: waves.count)
        self.waveManager = WaveManager(waves: waves)
        super.init(size: size)
        self.scaleMode = .resizeFill
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) not used") }

    // MARK: - Lifecycle

    override func didMove(to view: SKView) {
        backgroundColor = Theme.background
        worldLayer.zPosition = 0
        hudLayer.zPosition = 1000   // ensure HUD always draws above the world
        addChild(worldLayer)
        addChild(hudLayer)

        resolveLayout()
        drawMaze()
        drawPlatforms()
        buildHUD()

        waveManager.onSpawn = { [weak self] type, hp in
            self?.spawnEnemy(type: type, healthMultiplier: hp)
        }
        gameState.onChange = { [weak self] in self?.refreshHUD() }
        gameState.onGameOver = { [weak self] won in self?.endGame(won: won) }

        refreshHUD()
    }

    override func didChangeSize(_ oldSize: CGSize) {
        super.didChangeSize(oldSize)
        guard isNodeTreeReady else { return }
        // Re-layout HUD on rotation. Maze/platforms keep their initial layout to
        // avoid relocating live towers; the scene uses .resizeFill.
        layoutHUD()
    }

    private var isNodeTreeReady: Bool { startWaveButton != nil }

    // MARK: - Layout

    private func resolveLayout() {
        pathPoints = map.path(in: size)
        platformPositions = map.platforms(in: size)
    }

    private func drawMaze() {
        guard pathPoints.count > 1 else { return }

        let ribbon = CGMutablePath()
        ribbon.addLines(between: pathPoints)

        // Wide dark track.
        let track = SKShapeNode(path: ribbon)
        track.strokeColor = Theme.pathColor
        track.lineWidth = 48
        track.lineCap = .round
        track.lineJoin = .round
        track.zPosition = 1
        worldLayer.addChild(track)

        // Glowing green edge — the "green circle" signature.
        let edge = SKShapeNode(path: ribbon)
        edge.strokeColor = Theme.pathEdge
        edge.lineWidth = 3
        edge.lineCap = .round
        edge.lineJoin = .round
        edge.glowWidth = 2
        edge.zPosition = 2
        worldLayer.addChild(edge)

        // Spawn and exit markers.
        addMarker(at: pathPoints.first!, text: "START", color: .systemRed)
        addMarker(at: pathPoints.last!, text: "EXIT", color: .systemBlue)
    }

    private func addMarker(at point: CGPoint, text: String, color: SKColor) {
        let dot = SKShapeNode(circleOfRadius: 16)
        dot.position = point
        dot.fillColor = color.withAlphaComponent(0.85)
        dot.strokeColor = .white
        dot.lineWidth = 2
        dot.zPosition = 3
        worldLayer.addChild(dot)

        let label = SKLabelNode(fontNamed: Theme.fontBold)
        label.text = text
        label.fontSize = 11
        label.fontColor = .white
        label.position = CGPoint(x: point.x, y: point.y + 24)
        label.zPosition = 3
        worldLayer.addChild(label)
    }

    private func drawPlatforms() {
        for (i, pos) in platformPositions.enumerated() {
            let node = SKShapeNode(circleOfRadius: 22)
            node.position = pos
            node.fillColor = Theme.platform
            node.strokeColor = SKColor(white: 1, alpha: 0.18)
            node.lineWidth = 1.5
            node.zPosition = 5
            node.name = "platform_\(i)"
            worldLayer.addChild(node)
            platformNodes[i] = node

            let plus = SKLabelNode(fontNamed: Theme.fontBold)
            plus.text = "+"
            plus.fontSize = 24
            plus.fontColor = SKColor(white: 1, alpha: 0.30)
            plus.verticalAlignmentMode = .center
            plus.name = "platform_\(i)"
            plus.zPosition = 6
            node.addChild(plus)
        }
    }

    // MARK: - HUD

    private func buildHUD() {
        for label in [goldLabel, livesLabel, waveLabel] {
            label.fontSize = 18
            label.fontColor = Theme.hudText
            label.horizontalAlignmentMode = .left
            label.verticalAlignmentMode = .center
            label.zPosition = 1000
            hudLayer.addChild(label)
        }
        scoreLabel.fontSize = 13
        scoreLabel.fontColor = SKColor(white: 1, alpha: 0.7)
        scoreLabel.horizontalAlignmentMode = .right
        scoreLabel.verticalAlignmentMode = .center
        scoreLabel.zPosition = 1000
        hudLayer.addChild(scoreLabel)

        // Tower picker buttons.
        for type in TowerType.allCases {
            let btn = HUDButton(name: "pick_\(type.rawValue)",
                                title: type.displayName,
                                subtitle: "$\(type.buildCost)",
                                size: CGSize(width: 92, height: 46),
                                color: type.baseColor)
            btn.zPosition = 1000
            hudLayer.addChild(btn)
            towerButtons[type] = btn
        }
        towerButtons[selectedTowerType]?.setSelected(true)

        startWaveButton = HUDButton(name: "startWave",
                                    title: "Start Wave",
                                    size: CGSize(width: 130, height: 46),
                                    color: Theme.accent)
        startWaveButton.zPosition = 1000
        hudLayer.addChild(startWaveButton)

        layoutHUD()
    }

    private func layoutHUD() {
        let top = size.height - 28
        goldLabel.position = CGPoint(x: 16, y: top)
        livesLabel.position = CGPoint(x: 140, y: top)
        waveLabel.position = CGPoint(x: 250, y: top)
        scoreLabel.position = CGPoint(x: size.width - 16, y: top)

        // Bottom tower bar.
        let types = TowerType.allCases
        let btnW: CGFloat = 92
        let gap: CGFloat = 8
        let totalW = CGFloat(types.count) * btnW + CGFloat(types.count - 1) * gap
        var x = (size.width - totalW) / 2 + btnW / 2
        let y: CGFloat = 40
        for type in types {
            towerButtons[type]?.position = CGPoint(x: x, y: y)
            x += btnW + gap
        }

        startWaveButton.position = CGPoint(x: size.width - 85, y: 100)
    }

    private func refreshHUD() {
        goldLabel.text = "💰 \(gameState.gold)"
        livesLabel.text = "❤️ \(gameState.lives)"
        let shown = gameState.waveIndex   // 1-based once the first wave has started
        waveLabel.text = shown == 0
            ? "Get Ready"
            : "Wave \(min(shown, gameState.totalWaves))/\(gameState.totalWaves)"
        scoreLabel.text = "Score \(gameState.score)"

        for (type, btn) in towerButtons {
            btn.setEnabled(gameState.canAfford(type.buildCost))
        }
        startWaveButton.setEnabled(!waveManager.isWaveActive && !isGameOver)
    }

    // MARK: - Spawning

    private func spawnEnemy(type: EnemyType, healthMultiplier: CGFloat) {
        let enemy = EnemyNode(type: type, healthMultiplier: healthMultiplier, waypoints: pathPoints)
        worldLayer.addChild(enemy)
        enemies.append(enemy)
    }

    // MARK: - Touches

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let touch = touches.first else { return }
        let tapped = nodes(at: touch.location(in: self))
        let names = Set(tapped.compactMap { $0.name })

        // 1. HUD buttons take priority (they sit above the world). We check by
        // membership rather than draw order, since nodes(at:) ordering is not
        // guaranteed.
        if names.contains("startWave") {
            startWaveButton.flashPressed()
            handleStartWave()
            return
        }
        if let pick = names.first(where: { $0.hasPrefix("pick_") }),
           let raw = pick.components(separatedBy: "pick_").last,
           let type = TowerType(rawValue: raw) {
            towerButtons[type]?.flashPressed()
            selectTowerType(type)
            return
        }
        if names.contains("upgrade") { performUpgrade(); return }
        if names.contains("sell") { performSell(); return }

        // 2. World: tower tapped?
        if let tower = tapped.compactMap({ $0 as? TowerNode }).first
            ?? tapped.compactMap({ $0.parent as? TowerNode }).first {
            selectTower(tower)
            return
        }

        // 3. World: platform tapped?
        if let platform = names.first(where: { $0.hasPrefix("platform_") }),
           let idx = Int(platform.components(separatedBy: "_").last ?? "") {
            handlePlatformTap(index: idx)
            return
        }

        // 4. Empty space — deselect.
        deselectTower()
    }

    // MARK: - Actions

    private func handleStartWave() {
        guard !waveManager.isWaveActive, !isGameOver else { return }
        if waveManager.startNextWave() {
            gameState.advanceWave()
            refreshHUD()
        }
    }

    private func selectTowerType(_ type: TowerType) {
        towerButtons[selectedTowerType]?.setSelected(false)
        selectedTowerType = type
        towerButtons[type]?.setSelected(true)
        deselectTower()
    }

    private func handlePlatformTap(index: Int) {
        deselectTower()
        guard towersByPlatform[index] == nil else { return }
        let cost = selectedTowerType.buildCost
        guard gameState.canAfford(cost) else { flashInsufficientFunds(); return }
        gameState.spend(cost)

        let tower = TowerNode(type: selectedTowerType, platformIndex: index)
        tower.position = platformPositions[index]
        worldLayer.addChild(tower)
        towersByPlatform[index] = tower
        platformNodes[index]?.isHidden = true

        tower.run(.sequence([.scale(to: 1.2, duration: 0.08), .scale(to: 1.0, duration: 0.1)]))
    }

    private func selectTower(_ tower: TowerNode) {
        deselectTower()
        selectedTower = tower
        tower.setSelected(true)
        showTowerActionPanel(for: tower)
    }

    private func deselectTower() {
        selectedTower?.setSelected(false)
        selectedTower = nil
        towerActionPanel?.removeFromParent()
        towerActionPanel = nil
    }

    private func showTowerActionPanel(for tower: TowerNode) {
        let panel = SKNode()
        panel.zPosition = 1100

        let upgradeCost = tower.type.upgradeCost(toLevel: tower.level + 1)
        let upgradeTitle = tower.isMaxLevel ? "MAX" : "Upgrade"
        let upgradeSub = tower.isMaxLevel ? "Lv \(tower.level)" : "$\(upgradeCost)"
        let upgradeBtn = HUDButton(name: "upgrade",
                                   title: upgradeTitle,
                                   subtitle: upgradeSub,
                                   size: CGSize(width: 110, height: 46),
                                   color: Theme.accent)
        upgradeBtn.setEnabled(!tower.isMaxLevel && gameState.canAfford(upgradeCost))
        upgradeBtn.position = CGPoint(x: size.width / 2 - 60, y: 100)
        panel.addChild(upgradeBtn)

        let sellValue = sellValue(for: tower)
        let sellBtn = HUDButton(name: "sell",
                                title: "Sell",
                                subtitle: "+$\(sellValue)",
                                size: CGSize(width: 110, height: 46),
                                color: SKColor(red: 0.8, green: 0.4, blue: 0.4, alpha: 1))
        sellBtn.position = CGPoint(x: size.width / 2 + 60, y: 100)
        panel.addChild(sellBtn)

        hudLayer.addChild(panel)
        towerActionPanel = panel
    }

    private func sellValue(for tower: TowerNode) -> Int {
        var invested = tower.type.buildCost
        for lvl in 2...max(2, tower.level) where lvl <= tower.level {
            invested += tower.type.upgradeCost(toLevel: lvl)
        }
        return Int(Double(invested) * 0.7)
    }

    private func performUpgrade() {
        guard let tower = selectedTower, !tower.isMaxLevel else { return }
        let cost = tower.type.upgradeCost(toLevel: tower.level + 1)
        guard gameState.spend(cost) else { flashInsufficientFunds(); return }
        tower.upgrade()
        // Refresh panel.
        showTowerActionPanelRefresh(for: tower)
    }

    private func showTowerActionPanelRefresh(for tower: TowerNode) {
        towerActionPanel?.removeFromParent()
        towerActionPanel = nil
        showTowerActionPanel(for: tower)
    }

    private func performSell() {
        guard let tower = selectedTower else { return }
        gameState.earn(sellValue(for: tower))
        let idx = tower.platformIndex
        towersByPlatform[idx] = nil
        platformNodes[idx]?.isHidden = false
        tower.run(.sequence([.scale(to: 0.1, duration: 0.12), .removeFromParent()]))
        deselectTower()
    }

    private func flashInsufficientFunds() {
        let label = SKLabelNode(fontNamed: Theme.fontBold)
        label.text = "Not enough gold!"
        label.fontColor = .systemRed
        label.fontSize = 20
        label.position = CGPoint(x: size.width / 2, y: size.height / 2)
        label.zPosition = 2000
        hudLayer.addChild(label)
        label.run(.sequence([
            .group([.moveBy(x: 0, y: 30, duration: 0.6), .fadeOut(withDuration: 0.6)]),
            .removeFromParent()
        ]))
    }

    // MARK: - Game loop

    override func update(_ currentTime: TimeInterval) {
        if lastUpdateTime == 0 { lastUpdateTime = currentTime }
        var dt = currentTime - lastUpdateTime
        lastUpdateTime = currentTime
        if dt > 0.1 { dt = 0.1 }   // clamp after pauses
        guard !isGameOver else { return }

        waveManager.update(deltaTime: dt)
        updateEnemies(dt: dt)
        updateTowers(dt: dt)
        updateProjectiles(dt: dt)
        checkWaveCompletion()
    }

    private func updateEnemies(dt: TimeInterval) {
        var survivors: [EnemyNode] = []
        survivors.reserveCapacity(enemies.count)
        for enemy in enemies {
            enemy.update(deltaTime: dt)
            if enemy.didLeak {
                gameState.loseLife(enemy.type.leakDamage)
                enemy.removeFromParent()
            } else if enemy.isDead {
                rewardKill(enemy)
                spawnDeathBurst(at: enemy.position, color: enemy.type.baseColor)
                enemy.removeFromParent()
            } else {
                survivors.append(enemy)
            }
        }
        enemies = survivors
    }

    private func rewardKill(_ enemy: EnemyNode) {
        gameState.earn(enemy.type.bounty)
        gameState.addScore(enemy.type.scoreValue)
    }

    private func updateTowers(dt: TimeInterval) {
        for tower in towersByPlatform.values {
            if let target = tower.tick(deltaTime: dt, enemies: enemies) {
                fire(from: tower, at: target)
            }
        }
    }

    private func fire(from tower: TowerNode, at target: EnemyNode) {
        let stats = tower.stats
        let projectile = ProjectileNode(
            from: tower.position,
            target: target,
            stats: stats,
            color: tower.type.baseColor
        ) { [weak self] proj, primary in
            self?.resolveImpact(projectile: proj, primary: primary)
        }
        worldLayer.addChild(projectile)
        projectiles.append(projectile)
    }

    private func resolveImpact(projectile: ProjectileNode, primary: EnemyNode) {
        applyHit(to: primary, damage: projectile.damage,
                 slowFactor: projectile.slowFactor, slowDuration: projectile.slowDuration)

        // Splash damage to nearby enemies.
        if projectile.splashRadius > 0 {
            let r2 = projectile.splashRadius * projectile.splashRadius
            for enemy in enemies where enemy !== primary && !enemy.isDead {
                let dx = enemy.position.x - projectile.position.x
                let dy = enemy.position.y - projectile.position.y
                if dx * dx + dy * dy <= r2 {
                    applyHit(to: enemy, damage: projectile.damage * 0.6,
                             slowFactor: 0, slowDuration: 0)
                }
            }
        }
    }

    private func applyHit(to enemy: EnemyNode, damage: CGFloat,
                          slowFactor: CGFloat, slowDuration: TimeInterval) {
        if slowFactor > 0 { enemy.applySlow(factor: slowFactor, duration: slowDuration) }
        enemy.applyDamage(damage)
        // Death/reward is resolved centrally in updateEnemies next frame.
    }

    private func updateProjectiles(dt: TimeInterval) {
        for projectile in projectiles { projectile.update(deltaTime: dt) }
        projectiles.removeAll { $0.isSpent }
    }

    private func spawnDeathBurst(at point: CGPoint, color: SKColor) {
        let burst = SKShapeNode(circleOfRadius: 10)
        burst.position = point
        burst.fillColor = color
        burst.strokeColor = .white
        burst.zPosition = 60
        worldLayer.addChild(burst)
        burst.run(.sequence([
            .group([.scale(to: 2.0, duration: 0.2), .fadeOut(withDuration: 0.2)]),
            .removeFromParent()
        ]))
    }

    private func checkWaveCompletion() {
        guard waveManager.isWaveActive,
              waveManager.didFinishSpawning,
              enemies.isEmpty else { return }

        waveManager.completeWave()

        if waveManager.hasMoreWaves {
            // Inter-wave bonus.
            gameState.earn(20 + gameState.waveIndex * 2)
            showFloatingMessage("Wave cleared! +bonus gold")
            refreshHUD()
        } else {
            gameState.declareVictory()
        }
    }

    private func showFloatingMessage(_ text: String) {
        let label = SKLabelNode(fontNamed: Theme.fontBold)
        label.text = text
        label.fontColor = Theme.accent
        label.fontSize = 22
        label.position = CGPoint(x: size.width / 2, y: size.height * 0.6)
        label.zPosition = 1500
        hudLayer.addChild(label)
        label.run(.sequence([
            .group([.moveBy(x: 0, y: 40, duration: 1.2), .fadeOut(withDuration: 1.2)]),
            .removeFromParent()
        ]))
    }

    // MARK: - End

    private func endGame(won: Bool) {
        guard !isGameOver else { return }
        isGameOver = true
        HighScore.record(gameState.score)
        let overlay = GameOverScene(size: size, won: won,
                                    score: gameState.score,
                                    wavesSurvived: gameState.waveIndex)
        overlay.scaleMode = scaleMode
        view?.presentScene(overlay, transition: .crossFade(withDuration: 0.6))
    }
}
