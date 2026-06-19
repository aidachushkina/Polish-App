//
//  MainMenuScene.swift
//  GreenCircleTD
//
//  Title screen: branding, high score and a tap-to-play prompt.
//

import SpriteKit

final class MainMenuScene: SKScene {

    override func didMove(to view: SKView) {
        backgroundColor = Theme.background
        scaleMode = .resizeFill
        layoutContents()
    }

    override func didChangeSize(_ oldSize: CGSize) {
        super.didChangeSize(oldSize)
        removeAllChildren()
        layoutContents()
    }

    private func layoutContents() {
        let cx = size.width / 2

        // Decorative green circle behind the title.
        let ring = SKShapeNode(circleOfRadius: 70)
        ring.position = CGPoint(x: cx, y: size.height * 0.70)
        ring.fillColor = Theme.accent.withAlphaComponent(0.15)
        ring.strokeColor = Theme.accent
        ring.lineWidth = 4
        ring.glowWidth = 6
        addChild(ring)
        ring.run(.repeatForever(.sequence([
            .scale(to: 1.08, duration: 1.2),
            .scale(to: 1.0, duration: 1.2)
        ])))

        let title = SKLabelNode(fontNamed: Theme.fontBold)
        title.text = "GREEN CIRCLE"
        title.fontSize = 40
        title.fontColor = .white
        title.position = CGPoint(x: cx, y: size.height * 0.50)
        addChild(title)

        let subtitle = SKLabelNode(fontNamed: Theme.fontBold)
        subtitle.text = "TOWER DEFENSE"
        subtitle.fontSize = 22
        subtitle.fontColor = Theme.accent
        subtitle.position = CGPoint(x: cx, y: size.height * 0.50 - 34)
        addChild(subtitle)

        let high = SKLabelNode(fontNamed: Theme.fontRegular)
        high.text = "Best Score: \(HighScore.value)"
        high.fontSize = 16
        high.fontColor = SKColor(white: 1, alpha: 0.7)
        high.position = CGPoint(x: cx, y: size.height * 0.38)
        addChild(high)

        let play = HUDButton(name: "play", title: "PLAY",
                             size: CGSize(width: 200, height: 60),
                             color: Theme.accent)
        play.position = CGPoint(x: cx, y: size.height * 0.25)
        addChild(play)
        play.run(.repeatForever(.sequence([
            .fadeAlpha(to: 0.7, duration: 0.8),
            .fadeAlpha(to: 1.0, duration: 0.8)
        ])))

        let hint = SKLabelNode(fontNamed: Theme.fontRegular)
        hint.text = "Build towers • Stop the creeps • Survive 20 waves"
        hint.fontSize = 13
        hint.fontColor = SKColor(white: 1, alpha: 0.5)
        hint.position = CGPoint(x: cx, y: size.height * 0.14)
        addChild(hint)
    }

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        // Tapping anywhere (including the PLAY button) starts the game.
        startGame()
    }

    private func startGame() {
        let scene = GameScene(size: size)
        scene.scaleMode = .resizeFill
        view?.presentScene(scene, transition: .doorsOpenHorizontal(withDuration: 0.5))
    }
}
