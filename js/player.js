export function createPlayer(scene, x, y) {
  if (!scene.textures.exists('crunch-hero')) {
    const canvas = scene.textures.createCanvas('crunch-hero', 32, 36);
    const ctx = canvas.getContext();
    const px = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
    // Original teal square creature: deliberately simple, readable pixel silhouette.
    px(5, 5, 22, 25, '#087e83');
    px(7, 3, 18, 27, '#23c6ad');
    px(4, 10, 24, 17, '#23c6ad');
    px(9, 11, 4, 5, '#102b35'); px(20, 11, 4, 5, '#102b35');
    px(10, 12, 2, 2, '#ffffff'); px(21, 12, 2, 2, '#ffffff');
    px(12, 21, 9, 3, '#102b35'); px(14, 20, 5, 2, '#102b35');
    px(1, 17, 5, 7, '#087e83'); px(26, 17, 5, 7, '#087e83');
    px(8, 29, 6, 6, '#087e83'); px(19, 29, 6, 6, '#087e83');
    canvas.refresh();
  }
  const player = scene.physics.add.sprite(x, y, 'crunch-hero');
  player.setDisplaySize(48, 54);
  player.setCollideWorldBounds(true);
  player.setBounce(0.04);
  player.body.setSize(23, 28).setOffset(4, 5);
  player.setDepth(10);
  return player;
}
