//
//  GameMap.swift
//  GreenCircleTD
//
//  Describes the maze the creeps walk and the platforms where towers may be
//  built. The layout is expressed in a normalised 0...1 coordinate space so it
//  scales to any device, then resolved to scene points by `GameScene`.
//

import CoreGraphics

struct GameMap {

    /// Ordered waypoints (normalised) defining the creep path from spawn to exit.
    let normalizedPath: [CGPoint]

    /// Normalised positions of buildable tower platforms.
    let normalizedPlatforms: [CGPoint]

    /// Resolve a normalised point into scene coordinates for the given size.
    static func resolve(_ p: CGPoint, in size: CGSize) -> CGPoint {
        CGPoint(x: p.x * size.width, y: p.y * size.height)
    }

    func path(in size: CGSize) -> [CGPoint] {
        normalizedPath.map { GameMap.resolve($0, in: size) }
    }

    func platforms(in size: CGSize) -> [CGPoint] {
        normalizedPlatforms.map { GameMap.resolve($0, in: size) }
    }

    /// The default serpentine "Green Circle" maze. Origin is bottom-left
    /// (SpriteKit's default), y grows upward.
    static let classic = GameMap(
        normalizedPath: [
            CGPoint(x: -0.05, y: 0.85),
            CGPoint(x: 0.80, y: 0.85),
            CGPoint(x: 0.80, y: 0.65),
            CGPoint(x: 0.20, y: 0.65),
            CGPoint(x: 0.20, y: 0.45),
            CGPoint(x: 0.80, y: 0.45),
            CGPoint(x: 0.80, y: 0.25),
            CGPoint(x: 0.20, y: 0.25),
            CGPoint(x: 0.20, y: 0.10),
            CGPoint(x: 1.05, y: 0.10),
        ],
        normalizedPlatforms: [
            // Between the serpentine rows, where towers reach two lanes.
            CGPoint(x: 0.35, y: 0.75), CGPoint(x: 0.50, y: 0.75), CGPoint(x: 0.65, y: 0.75),
            CGPoint(x: 0.35, y: 0.55), CGPoint(x: 0.50, y: 0.55), CGPoint(x: 0.65, y: 0.55),
            CGPoint(x: 0.35, y: 0.35), CGPoint(x: 0.50, y: 0.35), CGPoint(x: 0.65, y: 0.35),
            CGPoint(x: 0.35, y: 0.18), CGPoint(x: 0.50, y: 0.18), CGPoint(x: 0.65, y: 0.18),
            CGPoint(x: 0.10, y: 0.55), CGPoint(x: 0.90, y: 0.55),
            CGPoint(x: 0.10, y: 0.35), CGPoint(x: 0.90, y: 0.35),
        ]
    )
}
