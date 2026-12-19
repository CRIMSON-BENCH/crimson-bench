//
//  CrimsonBenchVisionApp.swift
//  CrimsonBenchVision
//
//  Native visionOS spatial command center for the Crimson Bench suite.
//  Scene graph:
//    • "command"    — the flagship hub (sign-in → command center)
//    • "appDetail"  — per-app hand-off window (web experience + quick actions)
//    • "orbit"      — a volumetric arrangement of the 7 apps in space
//    • "membership" — all-access tiers + cross-sell
//    • "ambient"    — an immersive RealityKit ambience
//

import SwiftUI

@main
struct CrimsonBenchVisionApp: App {

    @State private var session = CBSession()
    @State private var wallet = WalletStore()

    var body: some Scene {

        // Flagship hub
        WindowGroup(id: "command") {
            RootView()
                .environment(session)
                .environment(wallet)
        }
        .defaultSize(width: 1200, height: 840)

        // Per-app hand-off (deep link / web experience in a window)
        WindowGroup(id: "appDetail", for: CBRoute.self) { $route in
            AppDetailWindow(route: route)
                .environment(session)
                .environment(wallet)
        }
        .defaultSize(width: 1000, height: 740)

        // Spatial arrangement — the 7 apps floating around the user
        WindowGroup(id: "orbit") {
            SpatialOrbitView()
                .environment(session)
                .environment(wallet)
        }
        .windowStyle(.volumetric)
        .defaultSize(width: 1.5, height: 1.1, depth: 1.5, in: .meters)

        // All-access membership + cross-sell
        WindowGroup(id: "membership") {
            MembershipView()
                .environment(session)
                .environment(wallet)
        }
        .defaultSize(width: 1120, height: 820)

        // Immersive ambience (optional, toggled from the hub)
        ImmersiveSpace(id: "ambient") {
            AmbientSpace()
                .environment(wallet)
        }
        .immersionStyle(selection: .constant(.mixed), in: .mixed)
    }
}
