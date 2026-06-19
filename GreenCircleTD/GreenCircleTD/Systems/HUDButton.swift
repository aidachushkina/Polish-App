//
//  HUDButton.swift
//  GreenCircleTD
//
//  A lightweight tappable button built from SpriteKit primitives. Hit-testing
//  is done by name in the owning scene, so the whole node tree carries the
//  button's `name`.
//

import SpriteKit

final class HUDButton: SKNode {

    private let background = SKShapeNode()
    private let titleLabel = SKLabelNode(fontNamed: Theme.fontBold)
    private let subtitleLabel = SKLabelNode(fontNamed: Theme.fontRegular)
    private let size: CGSize
    private let baseColor: SKColor

    private(set) var isEnabled = true

    init(name: String, title: String, subtitle: String? = nil,
         size: CGSize = CGSize(width: 120, height: 44),
         color: SKColor = Theme.accent) {
        self.size = size
        self.baseColor = color
        super.init()
        self.name = name

        let rect = CGRect(x: -size.width / 2, y: -size.height / 2,
                          width: size.width, height: size.height)
        background.path = CGPath(roundedRect: rect, cornerWidth: 10, cornerHeight: 10, transform: nil)
        background.fillColor = color
        background.strokeColor = color.blended(with: .white, fraction: 0.25)
        background.lineWidth = 1.5
        background.name = name
        addChild(background)

        titleLabel.text = title
        titleLabel.fontSize = 16
        titleLabel.fontColor = .black
        titleLabel.verticalAlignmentMode = .center
        titleLabel.horizontalAlignmentMode = .center
        titleLabel.name = name
        titleLabel.position = subtitle == nil ? .zero : CGPoint(x: 0, y: 7)
        addChild(titleLabel)

        if let subtitle = subtitle {
            subtitleLabel.text = subtitle
            subtitleLabel.fontSize = 11
            subtitleLabel.fontColor = SKColor(white: 0, alpha: 0.7)
            subtitleLabel.verticalAlignmentMode = .center
            subtitleLabel.position = CGPoint(x: 0, y: -10)
            subtitleLabel.name = name
            addChild(subtitleLabel)
        }
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) not used") }

    func setTitle(_ title: String) { titleLabel.text = title }
    func setSubtitle(_ subtitle: String) { subtitleLabel.text = subtitle }

    func setSelected(_ selected: Bool) {
        background.lineWidth = selected ? 4 : 1.5
        background.strokeColor = selected ? .white : baseColor.blended(with: .white, fraction: 0.25)
    }

    func setEnabled(_ enabled: Bool) {
        isEnabled = enabled
        alpha = enabled ? 1.0 : 0.4
    }

    func flashPressed() {
        run(.sequence([.scale(to: 0.92, duration: 0.05), .scale(to: 1.0, duration: 0.08)]))
    }
}
