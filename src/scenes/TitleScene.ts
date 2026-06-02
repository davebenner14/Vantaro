import * as Phaser from 'phaser'

export default class TitleScene extends Phaser.Scene {
    constructor() {
        super('TitleScene')
    }

    create() {
        this.cameras.main.setBackgroundColor('#000000')

        this.add.text(this.scale.width / 2, 180, 'VANTARO', {
            fontSize: '72px',
            color: '#ffffff'
        }).setOrigin(0.5)

        const startText = this.add.text(this.scale.width / 2, 320, 'Click or Press Any Key to Start', {
            fontSize: '28px',
            color: '#aaaaaa',
            backgroundColor: '#222222',
            padding: { x: 24, y: 14 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true })

        const startGame = () => {
            console.log('Starting GameScene...')
            this.scene.start('GameScene')
        }

        startText.on('pointerdown', startGame)

        this.input.on('pointerdown', startGame)

        this.input.keyboard?.on('keydown', startGame)
    }
}