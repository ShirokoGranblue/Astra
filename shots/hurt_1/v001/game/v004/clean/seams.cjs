const {resolve} = require('node:path')
const {writeFileSync} = require('node:fs')
const {createCanvas, loadImage} =
    require('node:module').createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')

async function contact() {
    const full = process.argv.includes('--full')
    const picks = [[27,'i030'],[30,'i031'],[33,'i032'],[36,'0007'],[38,'0008'],[40,'0009'],
                   [128,'0053'],[130,'0054'],[132,'0055'],[134,'i002'],[137,'i003'],[140,'i004']]
    const width = 388, height = 336
    const canvas = createCanvas(6 * width, 2 * height + 324)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#111726'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingQuality = 'high'
    for (const [idx,[tick,name]] of picks.entries()) {
        const x = idx % 6 * width, y = Math.floor(idx / 6) * height
        const im = await loadImage(resolve(__dirname, 'canvas/1024', String(tick).padStart(4,'0') + '.png'))
        const cut = tick === 36 || tick === 134
        ctx.fillStyle = cut ? '#ffcf84' : '#d1dfec'
        ctx.font = 'bold 22px Consolas'
        ctx.fillText((cut ? '> ' : '') + name, x + 12, y + 29)
        ctx.font = '17px Consolas'
        ctx.fillText('#' + String(tick).padStart(3, '0') + '   ' + (tick/72).toFixed(3) + ' s', x + 210, y + 28)
        ctx.fillStyle = '#293148'
        ctx.fillRect(x + 2, y + 40, width - 4, 288)
        const box = full ? [0, 0, 1024, 768] : [10, 116, 768, 576]
        ctx.drawImage(im, ...box, x + 2, y + 40, 384, 288)
        if (idx >= 6) {
            // Return cut at native resolution, from the shoulder to the waist and guard.
            ctx.fillRect(x + 2, y + height, 384, 320)
            ctx.drawImage(im, 234, 146, 384, 320, x + 2, y + height, 384, 320)
        }
    }
    const output = resolve('docs/review/trial/hurt_1/runtime/v004/clean', full ? 'seams_full.png' : 'seams.png')
    writeFileSync(output, canvas.toBuffer('image/png'), {flag:'wx'})
}
contact().catch(error => {console.error(error); process.exitCode = 1})
