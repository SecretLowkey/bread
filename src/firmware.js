// The program in the ROM chip, in 65C02 assembly. Ours, written for this board.
import { assemble } from './asm.js'; import { equates, code, tables } from './crypto.js';
// screen byte: dot A B C D E F G, high bit first
const G = { ' ': 0, '-': 1, 0: 0x7e, 1: 0x30, 2: 0x6d, 3: 0x79, 4: 0x33, 5: 0x5b, 6: 0x5f, 7: 0x70, 8: 0x7f, 9: 0x7b, A: 0x77, b: 0x1f, C: 0x4e, d: 0x3d, E: 0x4f, F: 0x47, H: 0x37, i: 0x10, G: 0x5e, K: 0x57, L: 0x0e, M: 0x76, n: 0x15, o: 0x1d, O: 0x7e, P: 0x67, r: 5, S: 0x5b, t: 0x0f, u: 0x1c, U: 0x3e, Y: 0x3b };
const text = (n, s) => { for (const c of s) if (!(c in G)) throw Error('no shape for ' + c); return line(n, s); }, line = (n, s) => `${n}: .byte ${s.padEnd(16).split('').map(c => G[c]).join(',')}`;
export const SOURCE = `
KEYS = $7F00
BTNS = $7F01
GPIO = $7F02
LOCK1 = $7F03
SAFE = $4000
T = $10
RAW = $11
CNT = $12
EV = $13
BRAW = $14
BEV = $15
MODE = $16
TMR = $17
AGE = $18
P = $19      ; pointer
NUM = $1b    ; 16 bit number
DIV = $1d
REM = $1f
Q = $21
POS = $23
CRC = $24    ; 4 bytes
I = $28
LEN = $29
TICK = $2a
BUF = $30
SHW = $40
DIG = $0200
JOB = $fb
PROG = $fc
${equates}.org $8000
start: sei
 cld
 ldx #$ff
 txs
 stz GPIO
 bit BTNS
 bmi hold     ; the alarm is on: touch nothing, wait for a power cut
 lda #$aa     ; can memory remember?
 sta $0100
 lda #$55
 sta $01ff
 cmp $01ff
 bne start
 lda $0100
 cmp #$aa
 bne start
 ldx #0
zero: stz $00,x
 stz DIG,x
 inx
 bne zero
 dec RAW
 jsr setup
 ldx #15      ; light every stroke, one digit at a time
b1: lda #$ff
 sta BUF,x
 jsr flush
 dex
 bpl b1
 ldx #15
b2: stz BUF,x
 jsr flush
 dex
 bpl b2
 lda #0
 jsr title
main: jsr keys
 jsr event
 lda JOB
 cmp #$5a    ; someone left a transaction in memory
 bne m0
 jsr sign
m0:
 inc AGE
 lda AGE
 and #63
 bne m1
 jsr setup    ; remind the screen how to behave, in case a wire came out
m1: lda TMR
 beq m2
 dec TMR
 ldx #2
 jsr wait
 bra main
m2: lda MODE
 asl
 tax
 jsr step
 jsr flush
 bra main
hold: bra hold
step: jmp (steps,x)
steps: .word sType,sCount,sSnake,sPrime

; ---- the screen
sb: sta T
${' asl T\n lda #$dc\n adc #0\n sta GPIO\n ora #2\n sta GPIO\n'.repeat(8)} rts
latch: lda #$fc
 sta GPIO
 lda #$dc
 sta GPIO
 rts
both: sta Q   ; register X gets A on both drivers
 txa
 jsr sb
 lda Q
 jsr sb
 txa
 jsr sb
 lda Q
 jsr sb
 bra latch
setup: lda #$dc
 sta GPIO
 ldx #15
 lda #0
 jsr both
 ldx #9
 lda #0
 jsr both
 ldx #11
 lda #7
 jsr both
 ldx #10
 lda #9
 jsr both
 ldx #12
 lda #1
 jsr both
 ldx #15
se: lda BUF,x
 eor #$ff
 sta SHW,x
 dex
 bpl se
flush: phx
 ldx #7
f1: lda BUF,x
 cmp SHW,x
 bne f2
 lda BUF+8,x
 cmp SHW+8,x
 beq f3
f2: txa
 inc a
 jsr sb
 lda BUF+8,x
 sta SHW+8,x
 jsr sb
 txa
 inc a
 jsr sb
 lda BUF,x
 sta SHW,x
 jsr sb
 jsr latch
f3: dex
 bpl f1
 plx
 rts
clear: ldx #15
cl: stz BUF,x
 dex
 bpl cl
 rts
show: sta P    ; text at A (low) Y (high)
 sty P+1
 ldy #15
sh: lda (P),y
 sta BUF,y
 dey
 bpl sh
 jmp flush
title: sta MODE
 asl
 tax
 lda names,x
 ldy names+1,x
 jsr show
 lda #24
 sta TMR
 stz LEN
 stz POS
 stz NUM
 stz NUM+1
 ldx #15
ti: stz DIG,x
 dex
 bpl ti
 rts
wait: ldy #0
wa: dey
 bne wa
 dex
 bne wait
 rts

; ---- keys and buttons
keys: lda #$ff
 sta EV
 ldx #3
k1: lda rows,x
 sta GPIO
 lda KEYS
 and #$0f
 cmp #$0f
 bne k2
 dex
 bpl k1
 lda #$ff
 bra k4
k2: sta T
 txa
 asl
 asl
k3: lsr T
 bcc k4
 inc a
 bra k3
k4: ldx #$dc
 stx GPIO
 cmp RAW
 beq k5
 sta RAW
 stz CNT
 bra k6
k5: lda CNT
 bne k6
 inc CNT
 lda RAW
 sta EV
k6: lda BTNS
 and #$1f
 tax
 eor BRAW
 stx BRAW
 and BRAW
 sta BEV
 rts
event: lda BEV
 beq e5
 lsr
 bcc ev1
 jmp ok
ev1:
 lsr
 bcs next
 lsr
 bcs back
 lsr
 bcc ev2
 jmp lock
ev2:
 lsr
 bcc e5
 jmp steal
e5: ldx EV
 bmi e6
 lda MODE
 beq e7
 lda #0       ; any key takes you back to typing
 jsr title
e7: lda TMR
 beq e8
 stz TMR
 jsr clear
e8: lda LEN
 bne e8b
 jsr clear
e8b: lda LEN
 cmp #16
 bcs e9
 inc LEN
e9: ldx EV
 ldy #0
ea: lda BUF+1,y
 sta BUF,y
 lda DIG+1,y
 sta DIG,y
 iny
 cpy #15
 bne ea
 lda map,x
 sta DIG+15
 tax
 lda font,x
 sta BUF+15
 jmp flush
e6: rts
next: lda MODE
 inc a
 and #3
 jmp title
back: lda MODE
 ora TMR
 bne bk
 ldx #14
ba: lda BUF,x
 sta BUF+1,x
 lda DIG,x
 sta DIG+1,x
 dex
 bpl ba
 stz BUF
 stz DIG
 lda LEN
 beq bb
 dec LEN
bb: jmp flush
bk: lda #0
 jmp title
lock: lda #$42
 sta SAFE
 sta LOCK1    ; from here on the hardware says no
 lda #<tLock
 ldy #>tLock
say: jsr show
 lda #40
 sta TMR
 rts
steal: lda #$66
 sta SAFE     ; with the lock closed this trips the alarm
 bit BTNS
 bpl st
 jmp hold
st: lda #<tOpen
 ldy #>tOpen
 bra say

; ---- ENTER: a CRC-32 fingerprint of the digits typed
ok: lda LEN
 bne o1
 rts
o1: lda #$ff
 sta CRC
 sta CRC+1
 sta CRC+2
 sta CRC+3
 sec
 lda #16
 sbc LEN
 tax
o2: lda DIG,x
 eor CRC
 sta CRC
 ldy #8
o3: lsr CRC+3
 ror CRC+2
 ror CRC+1
 ror CRC
 bcc o4
 lda CRC+3
 eor #$ed
 sta CRC+3
 lda CRC+2
 eor #$b8
 sta CRC+2
 lda CRC+1
 eor #$83
 sta CRC+1
 lda CRC
 eor #$20
 sta CRC
o4: dey
 bne o3
 inx
 cpx #16
 bne o2
 lda #<tHash
 ldy #>tHash
 jsr show
 ldx #3
 ldy #0
o5: lda CRC,x
 eor #$ff
 pha
 lsr
 lsr
 lsr
 lsr
 jsr hex
 pla
 and #15
 jsr hex
 dex
 bpl o5
 lda #255
 sta TMR
 stz LEN
 jmp flush
hex: phx
 tax
 lda font,x
 sta BUF+8,y
 iny
 plx
 rts

; ---- mode 0: typing
sType: lda LEN
 bne ty
 inc POS
 lda POS
 and #16      ; a blinking dash while it waits
 beq t2
 lda #1
t2: jsr blank
ty: ldx #1
 jmp wait
blank: pha
 jsr clear
 pla
 sta BUF+15
 rts

; ---- mode 1: count
sCount: ldx #15
c1: lda DIG,x
 inc a
 cmp #10
 bcc c2
 stz DIG,x
 dex
 bpl c1
 bra c3
c2: sta DIG,x
c3: jsr clear
 ldx #0
c4: lda DIG,x  ; skip zeros on the left
 bne c5
 inx
 cpx #15
 bne c4
c5: lda DIG,x
 tay
 lda font,y
 sta BUF,x
 inx
 cpx #16
 bne c5
 rts

; ---- mode 2: a snake that runs around the edge
sSnake: jsr clear
 lda POS
 inc a
 cmp #36
 bcc s1
 lda #0
s1: sta POS
 ldx #5
s2: jsr seg
 dec a
 bpl s3
 lda #35
s3: dex
 bne s2
 ldx #1
 jmp wait
seg: pha
 tay
 lda place,y
 pha
 lda stroke,y
 ply
 ora BUF,y
 sta BUF,y
 pla
 rts

; ---- mode 3: hunt for primes, one division per turn
sPrime: lda NUM
 ora NUM+1
 bne p1
 lda #2
 sta NUM
 bra found
p1: lda POS
 bne p2
 lda NUM      ; next candidate
 lsr
 bcs p0
 inc NUM
 bra pn
p0: clc
 lda NUM
 adc #2
 sta NUM
 bcc pn
 inc NUM+1
 bne pn
 stz NUM
pn: lda #3
 sta I
 sta POS
p2: lda I
 sta DIV
 stz DIV+1
 jsr divide
 lda Q+1
 bne p3
 lda Q        ; divisor is past the square root
 cmp I
 bcc found
p3: lda REM
 beq p4
 clc
 lda I
 adc #2
 sta I
 bcs found
 rts
p4: stz POS
 rts
found: stz POS
 lda #<tPrime
 ldy #>tPrime
 sta P
 sty P+1
 ldy #7
fo: lda (P),y
 sta BUF,y
 dey
 bpl fo
 lda NUM
 pha
 lda NUM+1
 pha
 ldx #15
f5: phx
 lda #10
 sta DIV
 stz DIV+1
 jsr divide
 plx
 ldy REM
 lda font,y
 sta BUF,x
 lda Q
 sta NUM
 lda Q+1
 sta NUM+1
 ora Q
 beq f6
 dex
 bra f5
f6: dex
 cpx #8
 bcc f7
 stz BUF,x
 bra f6
f7: pla
 sta NUM+1
 pla
 sta NUM
 rts
divide: lda NUM ; Q = NUM / DIV, REM = what is left
 sta Q
 lda NUM+1
 sta Q+1
 stz REM
 stz REM+1
 ldx #16
d1: asl Q
 rol Q+1
 rol REM
 rol REM+1
 sec
 lda REM
 sbc DIV
 tay
 lda REM+1
 sbc DIV+1
 bcc d2
 sta REM+1
 sty REM
 inc Q
d2: dex
 bne d1
 rts

; ---- sign the transaction in memory with a fresh key, then forget the key
sign: lda #$5b
 sta JOB
 stz PROG
 stz MODE
 stz LEN
 lda #<tSign
 ldy #>tSign
 jsr show
 jsr makekey
 ldy #0
 ldx MLEN+2         ; the board's own address goes into the message, where asked
sg1: lda PUB,y
 sta MSG,x
 inx
 iny
 cpy #32
 bne sg1
 jsr dosign
 lda #0
 ldx #127
sg2: sta SCA,x
 dex
 bpl sg2
 ldx #31
sg3: sta SEED,x
 dex
 bpl sg3
 lda #$5c
 sta JOB
 lda #<tDone
 ldy #>tDone
 jsr show
 lda #255
 sta TMR
 rts
step2: inc PROG    ; 88 of these per signature
 ldx PROG
 lda pct,x
 pha
 lsr
 lsr
 lsr
 lsr
 beq sg4
 tax
 lda font,x
sg4: sta BUF+14
 pla
 and #15
 tax
 lda font,x
 sta BUF+15
 jmp flush
pct: .byte ${[...Array(89)].map((_, i) => '$' + Math.min(99, Math.floor(i * 100 / 88))).join(',')}
${code}
codeend:
rows: .byte $d8,$d4,$cc,$5c
map: .byte 1,2,3,10,4,5,6,11,7,8,9,12,14,0,15,13
font: .byte ${[...'0123456789AbCdEF'].map(c => G[c]).join(',')}
names: .word tType,tCount,tSnake,tPrime
${text('tType', '     brEAd')}
${text('tCount', '     Count')}
${text('tSnake', '     SnAKE')}
${text('tPrime', 'PriME')}
${text('tLock', '     LoCKEd')}
${text('tOpen', '    Not LoCKEd'.replace('N', 'n'))}
${text('tHash', 'HASH')}
${text('tSign', 'SiGn')}
${text('tDone', '     SiGnEd')}
place: .byte ${[...Array(36)].map((_, i) => i < 16 ? i : i < 18 ? 15 : i < 34 ? 33 - i : 0).join(',')}
stroke: .byte ${[...Array(36)].map((_, i) => i < 16 ? 0x40 : i < 17 ? 0x20 : i < 18 ? 0x10 : i < 34 ? 8 : i < 35 ? 4 : 2).join(',')}
lastbyte:
${tables()}
.org $fffa
.word start,start,start
`;
// quick leaves out the light show at the start, for tests
export const build = quick => assemble(quick ? SOURCE.replace(/ ldx #15 +; light every[^]*?bpl b2\n/, "") : SOURCE);
