// Selectors
let generateBtn = document.getElementById("generateBtn")
let harmonySelect = document.getElementById("harmonySelect")
let colorInput = document.getElementById("colorInput")
let colorBoxes = [
    document.getElementById("box1"),
    document.getElementById("box2"),
    document.getElementById("box3"),
    document.getElementById("box4"),
    document.getElementById("box5")
]
let hexTexts = [
    document.getElementById("hex1"),
    document.getElementById("hex2"),
    document.getElementById("hex3"),
    document.getElementById("hex4"),
    document.getElementById("hex5")
]

// Initial Load
generatePalette()

// Event Listeners
generateBtn.addEventListener("click", () => {
    generatePalette()
})

colorInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        generatePalette()
    }
})

// Add Copy Event Listeners to Buttons
document.querySelectorAll(".copy-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
        let targetId = btn.getAttribute("data-target")
        let hexCode = document.getElementById(targetId).textContent
        copyToClipboard(hexCode)

        let originalText = btn.textContent
        btn.textContent = "Copied!"
        setTimeout(() => {
            btn.textContent = originalText
        }, 1500)
    })
})

// Functions

function generatePalette() {
    let mode = harmonySelect.value
    let baseColor = getBaseColor()
    let colors = generateHarmony(baseColor, mode)

    // Colors are already generated in a gradient (Dark -> Light) by generateHarmony
    // No need to sort anymore


    for (let i = 0; i < 5; i++) {
        let color = colors[i]

        // Set Background
        colorBoxes[i].style.backgroundColor = color

        // Set Text
        hexTexts[i].textContent = color

        // Set Contrast Color (Text & Button)
        let contrastColor = getContrastColor(color)
        colorBoxes[i].style.color = contrastColor
    }
}

// Helper to get raw luminance
function getLuminance(hex) {
    hex = hex.replace("#", "")
    let r = parseInt(hex.substr(0, 2), 16)
    let g = parseInt(hex.substr(2, 2), 16)
    let b = parseInt(hex.substr(4, 2), 16)
    // Rec. 601 Luma
    return (0.299 * r + 0.587 * g + 0.114 * b)
}

function getBaseColor() {
    let inputVal = colorInput.value.trim()
    if (isValidHex(inputVal)) {
        if (!inputVal.startsWith("#")) {
            inputVal = "#" + inputVal
        }
        return inputVal
    } else {
        return getRandomColor()
    }
}

function isValidHex(hex) {
    return /^#?([0-9A-F]{3}|[0-9A-F]{6})$/i.test(hex)
}

function getRandomColor() {
    let letters = "0123456789ABCDEF"
    let color = "#"
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)]
    }
    return color
}

// Color Harmony Logic
function generateHarmony(hex, mode) {
    let hsl = hexToHSL(hex)
    let colors = []

    // Base HSL values
    let h = hsl.h
    let s = hsl.s

    // We will establish a fixed set of Lightness values to GUARANTEE the gradient
    // [Darkest, Dark, Mid, Light, Lightest]
    let lightnessSteps = [15, 32, 50, 68, 85]

    // Pre-calculate hues based on mode
    let hueSteps = []

    switch (mode) {
        case "analogous": // -30, -15, 0, +15, +30
            hueSteps = [wrapHue(h - 30), wrapHue(h - 15), h, wrapHue(h + 15), wrapHue(h + 30)]
            break
        case "monochromatic": // All same hue
            hueSteps = [h, h, h, h, h]
            break
        case "triadic": // Base, +120, +240 repeated
            hueSteps = [h, wrapHue(h + 120), wrapHue(h + 240), h, wrapHue(h + 120)]
            break
        case "complementary": // Base, Base, Comp, Comp, Base
            let comp = wrapHue(h + 180)
            hueSteps = [h, h, comp, comp, h]
            break
        case "compound": // Base, +150, +210...
            hueSteps = [h, wrapHue(h + 150), wrapHue(h + 210), h, wrapHue(h + 150)]
            break
        default: // Random hues
            hueSteps = [h, Math.floor(Math.random() * 360), Math.floor(Math.random() * 360), Math.floor(Math.random() * 360), Math.floor(Math.random() * 360)]
    }

    // Now map these hues to our fixed Lightness gradient
    // We maximize saturation for better visual effect, or keep base saturation
    for (let i = 0; i < 5; i++) {
        colors.push(HSLToHex(hueSteps[i], s, lightnessSteps[i]))
    }

    return colors
}

// Helpers
function wrapHue(h) {
    if (h < 0) return h + 360
    if (h > 360) return h - 360
    return h
}

function clamp(val) {
    if (val < 0) return 0
    if (val > 100) return 100
    return val
}

function copyToClipboard(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
        }).catch(err => {
            console.error("Failed to copy", err)
        })
    } else {
        let textarea = document.createElement("textarea")
        textarea.value = text
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand("copy")
        document.body.removeChild(textarea)
    }
}

// WCAG Contrast Logic
function getContrastColor(hex) {
    hex = hex.replace("#", "")
    let r = parseInt(hex.substr(0, 2), 16)
    let g = parseInt(hex.substr(2, 2), 16)
    let b = parseInt(hex.substr(4, 2), 16)
    let yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000
    return (yiq >= 128) ? "black" : "white"
}

// Helper to get raw luminance
function getLuminance(hex) {
    hex = hex.replace("#", "")

    // Handle 3-digit hex
    if (hex.length === 3) {
        hex = hex.split("").map(char => char + char).join("")
    }

    let r = parseInt(hex.substr(0, 2), 16)
    let g = parseInt(hex.substr(2, 2), 16)
    let b = parseInt(hex.substr(4, 2), 16)

    // Rec. 601 Luma
    return (0.299 * r + 0.587 * g + 0.114 * b)
}

// Hex<->HSL Converters
function hexToHSL(H) {
    let r = 0, g = 0, b = 0
    if (H.length == 4) {
        r = "0x" + H[1] + H[1]
        g = "0x" + H[2] + H[2]
        b = "0x" + H[3] + H[3]
    } else if (H.length == 7) {
        r = "0x" + H[1] + H[2]
        g = "0x" + H[3] + H[4]
        b = "0x" + H[5] + H[6]
    }
    r /= 255
    g /= 255
    b /= 255
    let cmin = Math.min(r, g, b),
        cmax = Math.max(r, g, b),
        delta = cmax - cmin,
        h = 0, s = 0, l = 0

    if (delta == 0) h = 0
    else if (cmax == r) h = ((g - b) / delta) % 6
    else if (cmax == g) h = (b - r) / delta + 2
    else h = (r - g) / delta + 4

    h = Math.round(h * 60)
    if (h < 0) h += 360
    l = (cmax + cmin) / 2
    s = delta == 0 ? 0 : delta / (1 - Math.abs(2 * l - 1))
    s = +(s * 100).toFixed(1)
    l = +(l * 100).toFixed(1)

    return { h, s, l }
}

function HSLToHex(h, s, l) {
    s /= 100
    l /= 100
    let c = (1 - Math.abs(2 * l - 1)) * s,
        x = c * (1 - Math.abs((h / 60) % 2 - 1)),
        m = l - c / 2,
        r = 0, g = 0, b = 0

    if (0 <= h && h < 60) { r = c; g = x; b = 0 }
    else if (60 <= h && h < 120) { r = x; g = c; b = 0 }
    else if (120 <= h && h < 180) { r = 0; g = c; b = x }
    else if (180 <= h && h < 240) { r = 0; g = x; b = c }
    else if (240 <= h && h < 300) { r = x; g = 0; b = c }
    else if (300 <= h && h < 360) { r = c; g = 0; b = x }

    r = Math.round((r + m) * 255).toString(16)
    g = Math.round((g + m) * 255).toString(16)
    b = Math.round((b + m) * 255).toString(16)

    if (r.length == 1) r = "0" + r
    if (g.length == 1) g = "0" + g
    if (b.length == 1) b = "0" + b

    return "#" + r + g + b
}