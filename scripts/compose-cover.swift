import AppKit

// Composes phone screenshots side by side into a 1600x900 project cover
// (tall screenshots crop badly in the site's 16:9 frames). Used for glug-cover.jpg.
// Usage: swift scripts/compose-cover.swift out.jpg a.jpg b.jpg c.jpg
// Then strip metadata and make the thumbnail like the other screenshots
// (sips BMP round trip, JPEG full size + 720px copy in thumbs/).
// Background is Glug's cream; change it for other projects.
let args = CommandLine.arguments
let out = args[1]
let inputs = Array(args[2...])
let W = 1600, H = 900
let cs = CGColorSpaceCreateDeviceRGB()
let ctx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: 0, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.setFillColor(CGColor(red: 0.91, green: 0.89, blue: 0.83, alpha: 1))
ctx.fill(CGRect(x: 0, y: 0, width: W, height: H))
let phoneH: CGFloat = 800
let gap: CGFloat = 60
var widths: [CGFloat] = []
var imgs: [CGImage] = []
for p in inputs {
  let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: p) as CFURL, nil)!
  let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
  imgs.append(img)
  widths.append(phoneH * CGFloat(img.width) / CGFloat(img.height))
}
let total = widths.reduce(0, +) + gap * CGFloat(imgs.count - 1)
var x = (CGFloat(W) - total) / 2
let y = (CGFloat(H) - phoneH) / 2
for (i, img) in imgs.enumerated() {
  let r = CGRect(x: x, y: y, width: widths[i], height: phoneH)
  ctx.saveGState()
  ctx.setShadow(offset: CGSize(width: 0, height: -8), blur: 24, color: CGColor(red: 0, green: 0, blue: 0, alpha: 0.18))
  let path = CGPath(roundedRect: r, cornerWidth: 28, cornerHeight: 28, transform: nil)
  ctx.addPath(path); ctx.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1)); ctx.fillPath()
  ctx.restoreGState()
  ctx.saveGState()
  ctx.addPath(path); ctx.clip()
  ctx.interpolationQuality = .high
  ctx.draw(img, in: r)
  ctx.restoreGState()
  ctx.addPath(path); ctx.setStrokeColor(CGColor(red: 0.75, green: 0.73, blue: 0.66, alpha: 1)); ctx.setLineWidth(2); ctx.strokePath()
  x += widths[i] + gap
}
let cg = ctx.makeImage()!
let rep = NSBitmapImageRep(cgImage: cg)
try! rep.representation(using: .jpeg, properties: [.compressionFactor: 0.85])!.write(to: URL(fileURLWithPath: out))
