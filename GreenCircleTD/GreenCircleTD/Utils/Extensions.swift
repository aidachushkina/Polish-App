//
//  Extensions.swift
//  GreenCircleTD
//
//  Small shared helpers.
//

import SpriteKit

extension SKColor {
    /// Linearly blend toward another colour. `fraction` 0 = self, 1 = other.
    func blended(with other: SKColor, fraction: CGFloat) -> SKColor {
        let f = max(0, min(1, fraction))
        var r1: CGFloat = 0, g1: CGFloat = 0, b1: CGFloat = 0, a1: CGFloat = 0
        var r2: CGFloat = 0, g2: CGFloat = 0, b2: CGFloat = 0, a2: CGFloat = 0
        getRed(&r1, green: &g1, blue: &b1, alpha: &a1)
        other.getRed(&r2, green: &g2, blue: &b2, alpha: &a2)
        return SKColor(red: r1 + (r2 - r1) * f,
                       green: g1 + (g2 - g1) * f,
                       blue: b1 + (b2 - b1) * f,
                       alpha: a1 + (a2 - a1) * f)
    }
}

extension CGPoint {
    func distance(to other: CGPoint) -> CGFloat {
        let dx = other.x - x
        let dy = other.y - y
        return (dx * dx + dy * dy).squareRoot()
    }
}

enum Theme {
    static let background = SKColor(red: 0.09, green: 0.11, blue: 0.13, alpha: 1)
    static let pathColor  = SKColor(red: 0.22, green: 0.24, blue: 0.27, alpha: 1)
    static let pathEdge   = SKColor(red: 0.32, green: 0.85, blue: 0.45, alpha: 0.8)
    static let platform   = SKColor(red: 0.18, green: 0.20, blue: 0.23, alpha: 1)
    static let accent     = SKColor(red: 0.32, green: 0.85, blue: 0.45, alpha: 1)
    static let hudText    = SKColor.white
    static let fontBold   = "AvenirNext-Bold"
    static let fontRegular = "AvenirNext-Medium"
}

/// High score persistence.
enum HighScore {
    private static let key = "gctd.highScore"
    static var value: Int {
        get { UserDefaults.standard.integer(forKey: key) }
        set { UserDefaults.standard.set(newValue, forKey: key) }
    }
    /// Record if higher; returns true if a new record was set.
    @discardableResult
    static func record(_ score: Int) -> Bool {
        if score > value { value = score; return true }
        return false
    }
}
