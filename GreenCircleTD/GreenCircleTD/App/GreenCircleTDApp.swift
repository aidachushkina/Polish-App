//
//  GreenCircleTDApp.swift
//  GreenCircleTD
//
//  SwiftUI application entry point. Hosts the SpriteKit game inside a full-screen
//  SpriteView and presents the main menu first.
//

import SwiftUI
import SpriteKit

@main
struct GreenCircleTDApp: App {
    var body: some Scene {
        WindowGroup {
            GameContainerView()
                .ignoresSafeArea()
                .statusBarHidden(true)
                .persistentSystemOverlays(.hidden)
        }
    }
}

/// Bridges SpriteKit into SwiftUI. The scene is created exactly once and stored
/// in state; `scaleMode = .resizeFill` lets it adapt to the real view size, so
/// re-layouts never reset the running game.
struct GameContainerView: View {
    @State private var scene: SKScene = {
        // A sensible default; resizeFill adapts it to the device on first render.
        let scene = MainMenuScene(size: CGSize(width: 390, height: 844))
        scene.scaleMode = .resizeFill
        return scene
    }()

    var body: some View {
        SpriteView(scene: scene, options: [.ignoresSiblingOrder])
            .ignoresSafeArea()
    }
}
