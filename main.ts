function writeReg (reg: number, val: number) {
    pins.i2cWriteNumber(
    CAP1188_ADDR,
    (reg << 8) | val,
    NumberFormat.UInt16BE,
    false
    )
}
function readReg (reg: number) {
    pins.i2cWriteNumber(
    CAP1188_ADDR,
    reg,
    NumberFormat.UInt8BE,
    true
    )
    return pins.i2cReadNumber(CAP1188_ADDR, NumberFormat.UInt8BE, false)
}
let bitmask = 0
let raw_touched_a = 0
let CAP1188_ADDR = 0
let raw_touched_b = 0
let notes_playing = [0]
notes_playing.pop()
let Instrument = 0
let buttons_pressed = [
0,
0,
0,
0,
0,
0,
0,
0
]
let C_push_notes = [
46,
55,
60,
64,
67
]
let C_pull_notes = [
55,
59,
62,
65,
69
]
let G_push_notes = [
74,
71,
67,
0,
0
]
let G_pull_notes = [
0,
0,
0,
0,
0
]
serial.redirect(
SerialPin.P1,
SerialPin.P15,
BaudRate.BaudRate31250
)
midi.useRawSerial()
midi.channel(1).setInstrument(MidiInstrument.Accordion)
midi.channel(1).setVelocity(61)
pins.digitalWritePin(DigitalPin.P8, 1)
basic.pause(10)
pins.digitalWritePin(DigitalPin.P8, 0)
basic.pause(100)
// Device default address
CAP1188_ADDR = 41
// Set sensitivity to 8x gain (0x4F) - adjust to 0x3F (16x) if tacks feel unresponsive
writeReg(31, 31)
// Link LEDs to touch inputs (useful for debugging on Adafruit breakout)
writeReg(114, 255)
// Link LEDs to touch inputs (useful for debugging on Adafruit breakout)
writeReg(42, 0)
// Link LEDs to touch inputs (useful for debugging on Adafruit breakout)
writeReg(36, 36)
basic.forever(function () {
    let no_repeated_notes: number[] = []
    raw_touched_a = 7
    // Reset interrupt ready for next read
    writeReg(0, 0)
    // Make touched number from CAP1188 into a bit array
    for (let index = 0; index <= 7; index++) {
        bitmask = 2 ** index
        // Use bitmask to set individual bits in array to raw_touched number
        // Use bitmask to set individual bits in array to raw_touched number
        // Use bitmask to set individual bits in array to raw_touched number
        // Use bitmask to set individual bits in array to raw_touched number
        // Use bitmask to set individual bits in array to raw_touched number
        // Use bitmask to set individual bits in array to raw_touched number
        // Use bitmask to set individual bits in array to raw_touched number
        // Use bitmask to set individual bits in array to raw_touched number
        buttons_pressed[index] = Math.idiv(raw_touched_a, bitmask) % 2
    }
    // Populate the notes selected array with the midi note numbers from the button/midi note maps
    for (let index2 = 0; index2 <= 7; index2++) {
        let notes_selected: number[] = []
        bitmask = 2 ** index2
        if (index2 <= 4) {
            // If button is pressed get midi note number for first five buttons
            if (buttons_pressed[index2] == 1) {
                notes_selected.unshift(C_push_notes[index2])
            }
        }
        if (index2 >= 5) {
            // For buttons pressed get midi note numbers for the last three bits
            if (buttons_pressed[index2] == 1) {
                notes_selected.unshift(G_push_notes[index2 - 5])
            }
        }
        basic.pause(10)
        // Check and remove any repeated items. -1 means not found
        for (let value of notes_selected) {
            if (no_repeated_notes.indexOf(value) == -1) {
                no_repeated_notes.push(value)
            }
        }
    }
    for (let value of no_repeated_notes) {
        if (notes_playing.indexOf(value) < 0) {
            basic.showNumber(value)
            basic.pause(500)
            midi.toneOn(value)
            basic.clearScreen()
            notes_playing.push(value)
        }
    }
})
