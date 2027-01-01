// Ed25519 and SHA-512 for the 65C02, written for this board. Returns assembly text and the tables that sit in the ROM.
const p = 2n ** 255n - 19n, L = 2n ** 252n + 27742317777372353535851937790883648493n, M = (a, m = p) => ((a % m) + m) % m;
const pw = (b, e) => { let r = 1n; for (b = M(b); e; e >>= 1n) { if (e & 1n) r = r * b % p; b = b * b % p; } return r; }, inv = a => pw(a, p - 2n), d = M(-121665n * inv(121666n));
const add = ([a, b], [c, e]) => { const k = d * a % p * c % p * b % p * e % p; return [M((a * e + b * c) * inv(1n + k)), M((b * e + a * c) * inv(M(1n - k)))]; };
const B = [15112221349535400772501151409588531511454012693041857206046113283949847762202n, 46316835694926478169428394003475163141307993866256225615783033603165251855960n];
const le = (v, n) => [...Array(n)].map((_, i) => Number(v >> BigInt(8 * i) & 255n)), bytes = a => { const o = []; for (let i = 0; i < a.length; i += 32) o.push(' .byte ' + a.slice(i, i + 32).join(',')); return o.join('\n'); };
const rep = (n, f) => [...Array(n)].map((_, i) => f(i)).join('\n');
// round constants: the fractional parts of cube roots and square roots of primes
const primes = []; for (let n = 2; primes.length < 80; n++) if (primes.every(q => n % q)) primes.push(n);
const root = (v, k) => { let lo = 0n, hi = 1n << 80n; while (lo < hi) { const m = (lo + hi + 1n) >> 1n; if (m ** k <= v) lo = m; else hi = m - 1n; } return lo & (1n << 64n) - 1n; }, K = primes.map(q => root(BigInt(q) << 192n, 3n)), H0 = primes.slice(0, 8).map(q => root(BigInt(q) << 128n, 2n));
function comb() { // 2 tables of 64 points: sums of 2^(44k) B, and the same times 2^22
  const pows = []; let q = B; for (let i = 0; i < 264; i++) { pows.push(q); q = add(q, q); } const out = []; for (const s of [0, 22]) for (let i = 0; i < 64; i++) { let r = [0n, 1n]; for (let k = 0; k < 6; k++) if (i >> k & 1) r = add(r, pows[44 * k + s]); out.push(...le(M(r[1] + r[0]), 32), ...le(M(r[1] - r[0]), 32), ...le(2n * d * r[0] % p * r[1] % p, 32)); } return out;
}
// 64-bit turns: V ^= S turned right by n (or shifted, when shr)
const turn = (S, n, shr, first) => { let q = n >> 3, r = n & 7, left = 0; if (r > 4) { q++; left = 8 - r; r = 0; } let o = rep(8, i => ` lda ${S}+${(i + q) % 8}\n sta U+${i}`) + '\n'; o += rep(r, () => ` lda U\n lsr\n` + rep(8, i => ` ror U+${7 - i}`)) + '\n' + rep(left, () => ` lda U+7\n asl\n` + rep(8, i => ` rol U+${i}`)) + '\n'; if (shr) o += ` lda U+7\n and #${255 >> n}\n sta U+7\n`; return o + rep(8, i => first ? ` lda U+${i}\n sta V+${i}` : ` lda V+${i}\n eor U+${i}\n sta V+${i}`) + '\n'; };
const add8 = (D, S) => ' clc\n' + rep(8, i => ` lda ${D}+${i}\n adc ${S}+${i}\n sta ${D}+${i}`) + '\n';
// little programs for the field machine: operation, result, a, b
const S = Object.fromEntries('X Y Z T A B C D E F G H YP YM TD t0 t1 t2 t3 zi ax ay one zero'.split(' ').map((n, i) => [n, i])), OPS = { mul: 1, sqr: 2, add: 3, sub: 4 };
const prog = (n, s) => `${n}: .byte ${s.trim().split(/\s*;\s*/).map(l => { const [o, a, b, c] = l.split(' '); return [OPS[o], S[a], S[b], o === 'sqr' ? c || 1 : S[c]].join(','); }).join(',')},0`;
const invert = `sqr t0 Z;sqr t1 t0 2;mul t1 Z t1;mul t0 t0 t1;sqr t2 t0;mul t1 t1 t2;sqr t2 t1 5;mul t1 t2 t1;sqr t2 t1 10;mul t2 t2 t1;sqr t3 t2 20;mul t2 t3 t2;sqr t2 t2 10;mul t1 t2 t1;sqr t2 t1 50;mul t2 t2 t1;sqr t3 t2 100;mul t2 t3 t2;sqr t2 t2 50;mul t1 t2 t1;sqr t1 t1 5;mul zi t1 t0;mul ax X zi;mul ay Y zi`;
export const equates = `
FB = $50
P1L = $70
P1H = $72
P2L = $74
P2H = $76
CY = $78
TL = $79
RI = $7a
VP = $7b
REPS = $7d
VJ = $7e
FR = $80
FA = $c0
PA = $e0
PD = $e4
BI = $e6
TMPA = $e7
IDX = $e8
MP = $ea
HN = $ec
KP = $ee
RN = $f0
WX = $f1
PC10 = $f2
PC1 = $f3
LENL = $f4
SRC = $f6
SCP = $f8
BUSY = $fa
ST = $80
U = $c0
V = $c8
T1 = $50
T2 = $58
W = $0280
HS = $1000
SEED = $1040
PUB = $1060
SCA = $1080
PRE = $10a0
SCR = $10c0
SCK = $10e0
MBUF = $1100
SLOT = $0300
MSG = $2000
MLEN = $2800   ; two bytes, then where the signer's address goes
RES = $2810
COMB = $c000
QFL = $f000
QFH = $f200
QGL = $f400
QGH = $f600
M38L = $f800
M38H = $f900
SQL = $fa00
SQH = $fb00
KTAB = $fc00
`;
export const code = `
; ==== numbers modulo 2^255 - 19, 32 bytes each
mrow: ldy FA,x     ; add FA[x] times FB into FR, from column VJ
 sty P1L
 sty P1H
 tya
 eor #$ff
 sta P2L
 sta P2H
 stz CY
 jmp (VJ)
${rep(32, j => `mr${j}: ldy FB+${j}
 sec
 lda (P1L),y
 sbc (P2L),y
 sta TL
 lda (P1H),y
 sbc (P2H),y
 tay
 clc
 lda TL
 adc CY
 bcc ma${j}
 iny
 clc
ma${j}: adc FR+${j},x
 bcc mb${j}
 iny
mb${j}: sta FR+${j},x
 sty CY`)}
mr32: lda CY
 sta FR+32,x
 rts
mrl: .byte ${[...Array(33)].map((_, j) => '<mr' + j).join(',')}
mrh: .byte ${[...Array(33)].map((_, j) => '>mr' + j).join(',')}
wipe: ${rep(32, i => ` stz FR+${i}`)}
 rts
fmul: jsr wipe
 lda #<mr0
 sta VJ
 lda #>mr0
 sta VJ+1
 ldx #0
fm1: jsr mrow
 inx
 cpx #32
 bne fm1
 jmp fold
fsqr: jsr wipe
 stz FR+63
 ldx #0
fs1: lda mrl+1,x
 sta VJ
 lda mrh+1,x
 sta VJ+1
 jsr mrow
 inx
 cpx #31
 bne fs1
 asl FR
${rep(63, i => ` rol FR+${i + 1}`)}
 clc
${rep(32, i => ` ldy FA+${i}
 lda FR+${2 * i}
 adc SQL,y
 sta FR+${2 * i}
 lda FR+${2 * i + 1}
 adc SQH,y
 sta FR+${2 * i + 1}`)}
fold: clc           ; the top half counts 38 times
${rep(32, i => ` ldy FR+${32 + i}
 lda FR+${i}
 adc M38L,y
 sta FR+${i}`)}
 lda #0
 adc #0
 sta CY
 clc
${rep(31, i => ` ldy FR+${32 + i}
 lda FR+${i + 1}
 adc M38H,y
 sta FR+${i + 1}`)}
 ldy FR+63
 lda M38H,y
 adc CY
 tay
 clc
 lda FR
 adc M38L,y
 sta FR
 lda FR+1
 adc M38H,y
 sta FR+1
 bcc fo3
 ldx #2
fo1: inc FR,x
 bne fo3
 inx
 cpx #32
 bne fo1
 clc
 lda FR
 adc #38
 sta FR
 bcc fo3
 inc FR+1
fo3: rts
fadd: clc
${rep(32, i => ` lda FA+${i}\n adc FB+${i}\n sta FR+${i}`)}
fa1: bcs fa4
fa3: rts
fa4: ldx #0
 lda #38
fa2: clc
 adc FR,x
 sta FR,x
 bcc fa3
 lda #1
 inx
 cpx #32
 bne fa2
 ldx #0
 lda #38
 bra fa2
fsub: sec
${rep(32, i => ` lda FA+${i}\n sbc FB+${i}\n sta FR+${i}`)}
 bcs fb3
fb0: ldx #0
 lda #38
 sta TMPA
fb2: sec
 lda FR,x
 sbc TMPA
 sta FR,x
 bcs fb3
 lda #1
 sta TMPA
 inx
 cpx #32
 bne fb2
 bra fb0
fb3: rts
slot: sta PA        ; A = slot number, PA = where it is
 lsr
 lsr
 lsr
 clc
 adc #>SLOT
 sta PA+1
 lda PA
 asl
 asl
 asl
 asl
 asl
 sta PA
 rts
loadA: jsr slot
 ldy #31
la1: lda (PA),y
 sta FA,y
 dey
 bpl la1
 rts
loadB: jsr slot
 ldy #31
lb1: lda (PA),y
 sta FB,y
 dey
 bpl lb1
 rts
keep: jsr slot
 ldy #31
ke1: lda FR,y
 sta (PA),y
 dey
 bpl ke1
 rts
vnext: clc
 lda VP
 adc #4
 sta VP
 bcc vm
 inc VP+1
vm: lda (VP)        ; run the little program at VP
 bne vm1
 rts
vm1: ldy #2
 lda (VP),y
 jsr loadA
 lda (VP)
 cmp #2
 beq vsq
 ldy #3
 lda (VP),y
 jsr loadB
 lda (VP)
 cmp #3
 beq vad
 cmp #4
 beq vsu
 jsr fmul
vout: ldy #1
 lda (VP),y
 jsr keep
 bra vnext
vad: jsr fadd
 bra vout
vsu: jsr fsub
 bra vout
vsq: ldy #3
 lda (VP),y
 sta REPS
vs1: ldx #31
vs2: lda FA,x
 sta FB,x
 dex
 bpl vs2
 jsr fsqr
 dec REPS
 beq vout
 ldx #31
vs3: lda FR,x
 sta FA,x
 dex
 bpl vs3
 bra vs1
do: sta VP
 sty VP+1
 jmp vm
finit: lda #>QFL
 sta P1L+1
 lda #>QFH
 sta P1H+1
 lda #>QGL
 sta P2L+1
 lda #>QGH
 sta P2H+1
 rts
; ==== points on the curve
${prog('pDbl', 'sqr A X;sqr B Y;sqr C Z;add C C C;add H A B;add t0 X Y;sqr t0 t0;sub E H t0;sub G A B;add F C G;mul X E F;mul Y G H;mul T E H;mul Z F G')}
${prog('pAdd', 'sub t0 Y X;mul A t0 YM;add t0 Y X;mul B t0 YP;mul C T TD;add D Z Z;sub E B A;sub F D C;add G D C;add H B A;mul X E F;mul Y G H;mul T E H;mul Z F G')}
${prog('pInv', invert)}
grab: ldx #6        ; six bits of the scalar at SCP, 44 apart, starting at BI
 stz IDX
 lda BI
 sta TMPA
gr1: lda TMPA
 and #7
 tay
 lda bit1,y
 sta TL
 lda TMPA
 lsr
 lsr
 lsr
 tay
 lda IDX
 lsr
 sta IDX
 cpy #32
 bcs gr2
 lda (SCP),y
 and TL
 beq gr2
 lda IDX
 ora #32
 sta IDX
gr2: dex
 beq gr4
 clc
 lda TMPA
 adc #44
 sta TMPA
 bcc gr1
gr3: lsr IDX       ; past bit 255, so that bit is 0
gr4: rts
bit1: .byte 1,2,4,8,16,32,64,128
point: sta MP+1     ; add table point IDX; A = first page of the table
 lda IDX            ; 96 bytes each: IDX * 64 + IDX * 32
 stz MP
 lsr
 ror MP
 lsr
 ror MP
 sta TMPA           ; IDX * 64 in TMPA:MP
 lda TMPA
 lsr
 sta TL
 lda MP
 ror
 clc
 adc MP
 sta MP
 lda TMPA
 adc TL
 adc MP+1
 sta MP+1
 ldy #95
po1: lda (MP),y
 sta SLOT+${S.YP * 32},y
 dey
 bpl po1
 lda #<pAdd
 ldy #>pAdd
 jmp do
base: sta SCP       ; scalar at A Y times the base point, packed into 32 bytes at FA
 sty SCP+1
 jsr finit
 ldx #127
ba1: stz SLOT,x
 dex
 bpl ba1
 inc SLOT+${S.Y * 32}
 inc SLOT+${S.Z * 32}
 lda #21
 sta RI
ba2: lda #<pDbl
 ldy #>pDbl
 jsr do
 jsr step2
 clc
 lda RI
 adc #22
 sta BI
 jsr grab
 lda #>COMB+$1800
 jsr point
 jsr step2
 lda RI
 sta BI
 jsr grab
 lda #>COMB
 jsr point
 dec RI
 bpl ba2
 lda #<pInv
 ldy #>pInv
 jsr do
 lda #${S.ax}
 jsr loadA
 jsr tidy
 lda FA
 pha
 lda #${S.ay}
 jsr loadA
 jsr tidy
 pla
 lsr
 bcc ba4
 lda FA+31
 ora #$80
 sta FA+31
ba4: rts
tidy: jsr ty1       ; bring FA below 2^255 - 19
ty1: sec
 lda FA
 sbc #$ed
 sta FR
 ldx #1
 ldy #30
ty2: lda FA,x
 sbc #$ff
 sta FR,x
 inx
 dey
 bne ty2
 lda FA+31
 sbc #$7f
 sta FR+31
 bcc ty4
 ldx #31
ty3: lda FR,x
 sta FA,x
 dex
 bpl ty3
ty4: rts
; ==== numbers modulo the group order, kept at FA
double: asl FA
${rep(31, i => ` rol FA+${i + 1}`)}
less: sec
${le(L, 32).map((b, i) => ` lda FA+${i}\n sbc #${b}\n sta FR+${i}`).join('\n')}
 bcs le2
 rts
le2:
${rep(32, i => ` lda FR+${i}\n sta FA+${i}`)}
le1: rts
clrA: ldx #31
ca1: stz FA,x
 dex
 bpl ca1
 rts
modL: jsr clrA      ; the 64 bytes at HS, modulo the group order
 ldx #63
mo1: stx IDX        ; so anyone watching can see it move
 lda HS,x
 sta TMPA
 ldy #8
mo2: jsr double
 asl TMPA
 bcc mo3
 phx
 ldx #0
mo4: inc FA,x
 bne mo5
 inx
 bra mo4
mo5: plx
 jsr less
mo3: dey
 bne mo2
 dex
 bpl mo1
 rts
muladd: jsr clrA    ; SCK * SCA + SCR
 ldx #31
mu1: lda SCK,x
 sta TMPA
 stx IDX
 ldy #8
mu2: jsr double
 asl TMPA
 bcs mu7
 jmp mu3
mu7: clc
${rep(32, i => ` lda FA+${i}\n adc SCA+${i}\n sta FA+${i}`)}
 jsr less
mu3: dey
 beq mu4
 jmp mu2
mu4: ldx IDX
 dex
 bmi mu5
 jmp mu1
mu5: clc
${rep(32, i => ` lda FA+${i}\n adc SCR+${i}\n sta FA+${i}`)}
 jmp less
; ==== SHA-512 of LENL bytes at MBUF, answer at HS
sha: lda LENL
 sta MP
 clc
 lda LENL+1
 adc #>MBUF
 sta MP+1
 lda #$80
 sta (MP)
sp1: inc MP         ; zeros until the block has 16 bytes left
 bne sp2
 inc MP+1
sp2: lda MP
 and #127
 cmp #112
 beq sp3
 lda #0
 sta (MP)
 bra sp1
sp3: ldy #13
 lda #0
sp4: sta (MP),y
 dey
 bpl sp4
 lda LENL           ; length in bits, big end first
 asl
 sta TL
 lda LENL+1
 rol
 sta TMPA
 asl TL
 rol TMPA
 asl TL
 rol TMPA
 ldy #15
 lda TL
 sta (MP),y
 dey
 lda TMPA
 sta (MP),y
 lda MP
 ora #$7f
 sta SRC            ; last byte of the message
 lda MP+1
 sta SRC+1
 ldx #63
sp5: lda h0,x
 sta HS,x
 dex
 bpl sp5
 lda #<MBUF
 sta MP
 lda #>MBUF
 sta MP+1
block: ldy #127     ; flip each 8 bytes around
bl1: tya
 eor #7
 tax
 lda (MP),y
 sta W,x
 dey
 bpl bl1
 ldx #63
bl2: lda HS,x
 sta ST,x
 dex
 bpl bl2
 lda #<KTAB
 sta KP
 lda #>KTAB
 sta KP+1
 stz RN
round: lda RN
 and #15
 asl
 asl
 asl
 sta WX
 lda RN
 cmp #16
 bcs sched
 jmp mix
sched: lda WX       ; stretch the message: W[i] += s0(W[i+1]) + W[i+9] + s1(W[i+14])
 clc
 adc #8
 and #127
 tax
${rep(8, i => ` lda W+${i},x\n sta T1+${i}`)}
${turn('T1', 1, 0, 1)}${turn('T1', 8)}${turn('T1', 7, 1)} ldx WX
 clc
${rep(8, i => ` lda W+${i},x\n adc V+${i}\n sta T2+${i}`)}
 lda WX
 clc
 adc #72
 and #127
 tax
 clc
${rep(8, i => ` lda W+${i},x\n adc T2+${i}\n sta T2+${i}`)}
 lda WX
 clc
 adc #112
 and #127
 tax
${rep(8, i => ` lda W+${i},x\n sta T1+${i}`)}
${turn('T1', 19, 0, 1)}${turn('T1', 61)}${turn('T1', 6, 1)} ldx WX
 clc
${rep(8, i => ` lda T2+${i}\n adc V+${i}\n sta W+${i},x`)}
mix: ${turn('ST+32', 14, 0, 1).trimStart()}${turn('ST+32', 18)}${turn('ST+32', 41)} ldx WX
 clc
${rep(8, i => ` lda ST+${56 + i}\n adc V+${i}\n sta T1+${i}`)}
 clc
${rep(8, i => ` lda T1+${i}\n adc W+${i},x\n sta T1+${i}`)}
 ldy #0
 clc
${rep(8, i => ` lda T1+${i}\n adc (KP),y\n sta T1+${i}\n iny`)}
${rep(8, i => ` lda ST+${40 + i}\n eor ST+${48 + i}\n and ST+${32 + i}\n eor ST+${48 + i}\n sta V+${i}`)}
${add8('T1', 'V')}${turn('ST', 28, 0, 1)}${turn('ST', 34)}${turn('ST', 39)}${rep(8, i => ` lda V+${i}\n sta T2+${i}\n lda ST+${i}\n ora ST+${8 + i}\n and ST+${16 + i}\n sta U+${i}\n lda ST+${i}\n and ST+${8 + i}\n ora U+${i}\n sta U+${i}`)}
${add8('T2', 'U')} ldx #55
mx1: lda ST,x
 sta ST+8,x
 dex
 bpl mx1
${add8('ST+32', 'T1')} clc
${rep(8, i => ` lda T1+${i}\n adc T2+${i}\n sta ST+${i}`)}
 clc
 lda KP
 adc #8
 sta KP
 bcc mx2
 inc KP+1
mx2: inc RN
 lda RN
 cmp #80
 beq mx3
 jmp round
mx3: ldx #0         ; add this block to the running hash
mx4: clc
 ldy #8
mx5: lda HS,x
 adc ST,x
 sta HS,x
 inx
 dey
 bne mx5
 cpx #64
 bne mx4
 lda MP             ; was that the last block?
 ora #$7f
 cmp SRC
 bne mx6
 lda MP+1
 cmp SRC+1
 beq mx7
mx6: clc
 lda MP
 adc #128
 sta MP
 bcc mx8
 inc MP+1
mx8: jmp block
mx7: ldx #0         ; flip to the byte order everyone uses
mx9: txa
 eor #7
 tay
 lda HS,x
 sta MBUF,y
 inx
 cpx #64
 bne mx9
 dex
mxa: lda MBUF,x
 sta HS,x
 dex
 bpl mxa
 rts
h0: .byte ${H0.flatMap(h => le(h, 8)).join(',')}
; ==== the signer
secret: lda #32     ; seed -> scalar and prefix
 sta LENL
 stz LENL+1
 ldx #31
se1: lda SEED,x
 sta MBUF,x
 dex
 bpl se1
 jsr sha
 ldx #31
se2: lda HS+32,x
 sta PRE,x
 lda HS,x
 sta SCK,x          ; the clamped scalar, before reduction
 stz HS+32,x
 dex
 bpl se2
 lda SCK
 and #$f8
 sta SCK
 sta HS
 lda SCK+31
 and #$3f
 ora #$40
 sta SCK+31
 sta HS+31
 jsr modL
 ldx #31
se3: lda FA,x
 sta SCA,x
 dex
 bpl se3
 rts
makekey: jsr secret ; public key at PUB
 lda #<SCK
 ldy #>SCK
 jsr base
 ldx #31
mk1: lda FA,x
 sta PUB,x
 dex
 bpl mk1
 rts
body: clc           ; copy the message after A bytes and hash it all
 sta MP
 adc MLEN
 sta LENL
 lda #0
 adc MLEN+1
 sta LENL+1
 lda #>MBUF
 sta MP+1
 lda #<MSG
 sta SRC
 lda #>MSG
 sta SRC+1
 lda MLEN
 sta HN
 lda MLEN+1
 sta HN+1
bo1: lda HN
 ora HN+1
 beq bo5
 lda (SRC)
 sta (MP)
 inc SRC
 bne bo2
 inc SRC+1
bo2: inc MP
 bne bo3
 inc MP+1
bo3: lda HN
 bne bo4
 dec HN+1
bo4: dec HN
 bra bo1
bo5: jmp sha
dosign: jsr secret  ; signature at RES: R then S
 ldx #31
si1: lda PRE,x
 sta MBUF,x
 dex
 bpl si1
 lda #32
 jsr body
 jsr modL
 ldx #31
si2: lda FA,x
 sta SCR,x
 dex
 bpl si2
 lda #<SCR
 ldy #>SCR
 jsr base
 ldx #31
si3: lda FA,x
 sta RES,x
 sta MBUF,x
 lda PUB,x
 sta MBUF+32,x
 dex
 bpl si3
 lda #64
 jsr body
 jsr modL
 ldx #31
si4: lda FA,x
 sta SCK,x
 dex
 bpl si4
 jsr muladd
 ldx #31
si5: lda FA,x
 sta RES+32,x
 dex
 bpl si5
 rts
`;
export function tables() {
  const T = (n, f) => [...Array(n)].map((_, i) => f(i)), f = x => x * x >> 2;
  return `.org COMB\n${bytes(comb())}\n.org QFL\n${bytes(T(512, i => f(i) & 255))}\n.org QFH\n${bytes(T(512, i => f(i) >> 8 & 255))}\n.org QGL\n${bytes(T(512, i => f(i - 255) & 255))}\n.org QGH\n${bytes(T(512, i => f(i - 255) >> 8 & 255))}\n.org M38L\n${bytes(T(256, i => i * 38 & 255))}\n.org M38H\n${bytes(T(256, i => i * 38 >> 8))}\n.org SQL\n${bytes(T(256, i => i * i & 255))}\n.org SQH\n${bytes(T(256, i => i * i >> 8))}\n.org KTAB\n${bytes(K.flatMap(k => le(k, 8)))}\n`;
}
