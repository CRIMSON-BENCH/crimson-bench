//
//  AccentOrb.swift
//  CrimsonBenchVision
//
//  A small RealityKit accent — a slowly rotating, emissive crimson orb with
//  orbiting satellites. Used in the command-center header so the hub reads as a
//  real spatial app rather than a flat panel.
//

import SwiftUI
import RealityKit
import UIKit

struct AccentOrb: View {
    var diameter: CGFloat = 150

    var body: some View {
        TimelineView(.animation) { timeline in
            let t = timeline.date.timeIntervalSinceReferenceDate
            RealityView { content in
                content.add(Self.makeRig())
            } update: { content in
                guard let rig = content.entities.first else { return }
                rig.orientation = simd_quatf(angle: Float(t) * 0.35, axis: [0, 1, 0])
                for child in rig.children where child.name.hasPrefix("sat") {
                    let i = Float(child.name.dropFirst(3)) ?? 0
                    let a = Float(t) * 0.9 + i * (.pi * 2 / 3)
                    let r: Float = 0.085
                    child.position = [cos(a) * r, sin(a * 1.3) * 0.02, sin(a) * r]
                }
            }
            .frame(width: diameter, height: diameter)
            .frame(depth: diameter)
        }
    }

    // MARK: Rig

    private static func makeRig() -> Entity {
        let rig = Entity()

        // Core orb — emissive crimson.
        let core = ModelEntity(
            mesh: .generateSphere(radius: 0.055),
            materials: [orbMaterial(
                base: UIColor(red: 0.69, green: 0.11, blue: 0.14, alpha: 1.0),
                emissive: UIColor(red: 0.88, green: 0.23, blue: 0.27, alpha: 1.0),
                intensity: 2.4)])
        core.name = "core"
        rig.addChild(core)

        // Halo shell — faint, larger, translucent.
        var halo = PhysicallyBasedMaterial()
        halo.baseColor = .init(tint: UIColor(red: 0.69, green: 0.11, blue: 0.14, alpha: 1.0))
        halo.emissiveColor = .init(color: UIColor(red: 0.88, green: 0.23, blue: 0.27, alpha: 1.0))
        halo.emissiveIntensity = 0.6
        halo.blending = .transparent(opacity: .init(floatLiteral: 0.12))
        halo.roughness = 1.0
        let shell = ModelEntity(mesh: .generateSphere(radius: 0.075), materials: [halo])
        rig.addChild(shell)

        // Three orbiting satellites.
        for i in 0..<3 {
            let sat = ModelEntity(
                mesh: .generateSphere(radius: 0.012),
                materials: [orbMaterial(
                    base: .white,
                    emissive: UIColor(white: 1.0, alpha: 1.0),
                    intensity: 1.4)])
            sat.name = "sat\(i)"
            rig.addChild(sat)
        }
        return rig
    }

    private static func orbMaterial(base: UIColor, emissive: UIColor, intensity: Float) -> PhysicallyBasedMaterial {
        var m = PhysicallyBasedMaterial()
        m.baseColor = .init(tint: base)
        m.emissiveColor = .init(color: emissive)
        m.emissiveIntensity = intensity
        m.roughness = 0.35
        m.metallic = 0.1
        return m
    }
}
