import * as Phaser from 'phaser'
import TitleScene from '../scenes/TitleScene'
import GameScene from '../scenes/GameScene'

const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 1280,
    height: 720,
    parent: 'game-container',
    backgroundColor: '#000000',
    scene: [TitleScene, GameScene]
}

const StartGame = (parent: string) => {
    return new Phaser.Game({
        ...config,
        parent
    })
}

export default StartGame