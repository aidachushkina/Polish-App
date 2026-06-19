//
//  GameOverScene.swift
//  GreenCircleTD
//
//  Shown when the player wins or loses. Reports the result and offers a replay.
//

import SpriteKit

final class GameOverScene: SKScene {

    private let won: Bool
    private let score: Int
    private let wavesSurvived: Int

    init(size: CGSize, won: Bool, score: Int, wavesSurvived: Int) {
        self.won = won
        self.score = score
        self.wavesSurvived = wavesSurvived
        super.init(size: size)
        self.scaleMode = .resizeFill
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) not used") }

    override func didMove(to view: SKView) {
        backgroundColor = Theme.background
        layoutContents()
    }

    override func didChangeSize(_ oldSize: CGSize) {
        super.didChangeSize(oldSize)
        removeAllChildren()
        layoutContents()
    }

    private func layoutContents() {
        let cx = size.width / 2

        let headline = SKLabelNode(fontNamed: Theme.fontBold)
        headline.text = won ? "VICTORY!" : "DEFEATED"
        headline.fontSize = 46
        headline.fontColor = won ? Theme.accent : .systemRed
        headline.position = CGPoint(x: cx, y: size.height * 0.62)
        addChild(headline)

        let scoreLabel = SKLabelNode(fontNamed: Theme.fontBold)
        scoreLabel.text = "Score: \(score)"
        scoreLabel.fontSize = 26
        scoreLabel.fontColor = .white
        scoreLabel.position = CGPoint(x: cx, y: size.height * 0.52)
        addChild(scoreLabel)

        let waves = SKLabelNode(fontNamed: Theme.fontRegular)
        waves.text = "Waves survived: \(wavesSurvived)"
        waves.fontSize = 16
        waves.fontColor = SKColor(white: 1, alpha: 0.75)
        waves.position = CGPoint(x: cx, y: size.height * 0.52 - 30)
        addChild(waves)

        if score >= HighScore.value && score > 0 {
            let best = SKLabelNode(fontNamed: Theme.fontBold)
            best.text = "★ New Best Score! ★"
            best.fontSize = 18
            best.fontColor = .systemYellow
            best.position = CGPoint(x: cx, y: size.height * 0.44)
            addChild(best)
        }

        let replay = HUDButton(name: "replay", title: "PLAY AGAIN",
                               size: CGSize(width: 200, height: 56),
                               color: Theme.accent)
        replay.position = CGPoint(x: cx, y: size.height * 0.30)
        addChild(replay)

        let menu = HUDButton(name: "menu", title: "MAIN MENU",
                             size: CGSize(width: 200, height: 50),
                             color: SKColor(white: 0.3, alpha: 1))
        menu.position = CGPoint(x: cx, y: size.height * 0.30 - 70)
        addChild(menu)
    }

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let touch = touches.first else { return }
        let names = nodes(at: touch.location(in: self)).compactMap { $0.name }
        if names.contains("replay") {
            present(GameScene(size: size))
        } else if names.contains("menu") {
            present(MainMenuScene(size: size))
        }
    }

    private func present(_ scene: SKScene) {
        scene.scaleMode = .resizeFill
        view?.presentScene(scene, transition: .crossFade(withDuration: 0.4))
    }
}
