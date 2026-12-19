//
//  AmbientSpace.swift
//  CrimsonBenchVision
//
//  An optional immersive ambience: a slowly drifting field of emissive crimson
//  motes around the user. Toggled from the command-center ornament.
//

import SwiftUI
import RealityKit
import UIKit

struct AmbientSpace: View {
    var body: some View {
        TimelineView(.animation) { timeline in
            let t = timeline.date.timeIntervalSinceReferenceDate
            RealityView { content in
                content.add(Self.makeField())
            } update: { content in
                content.entities.first?.orientation = simd_quatf(angle: Float(t) * 0.04, axis: [0, 1, 0])
            }
        }
    }

    private static func makeField() -> Entity {
        let field = Entity()
        var rng = SystemRandomNumberGenerator()
        for i in 0..<60 {
            let radius = Float.random(in: 1.4...3.2, using: &rng)
            let theta = Float.random(in: 0...(2 * .pi), using: &rng)
            let y = Float.random(in: -1.0...1.8, using: &rng)
            let size = Float.random(in: 0.01...0.03, using: &rng)

            var mat = PhysicallyBasedMaterial()
            let warm = Float.random(in: 0...1, using: &rng)
            let color = UIColor(
                red: CGFloat(0.69 + 0.2 * warm),
                green: CGFloat(0.11 + 0.08 * warm),
                blue: CGFloat(0.14 + 0.05 * warm),
                alpha: 1.0)
            mat.baseColor = .init(tint: color)
            mat.emissiveColor = .init(color: color)
            mat.emissiveIntensity = Float.random(in: 0.8...2.2, using: &rng)
            mat.blending = .transparent(opacity: .init(floatLiteral: 0.85))

            let mote = ModelEntity(mesh: .generateSphere(radius: size), materials: [mat])
            mote.name = "mote\(i)"
            mote.position = [cos(theta) * radius, y, sin(theta) * radius]
            field.addChild(mote)
        }
        return field
    }
}
