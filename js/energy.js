export function createEnergy(scene) {
  const state = {
    value: 100,
    paused: false,
    spend(amount) {
      if (this.paused) return;
      this.value = Math.max(0, this.value - amount);
      this.updateHud();
      if (this.value <= 0) {
        this.paused = true;
        scene.physics.pause();
        scene.events.emit('energy-empty');
      }
    },
    updateHud() {
      const fill = document.getElementById('energy-fill');
      const value = document.getElementById('energy-value');
      if (!fill || !value) return;
      fill.style.width = this.value + '%';
      fill.style.background = this.value < 25 ? '#ff6b6b' : this.value < 55 ? '#ffd166' : '#42e0ad';
      value.textContent = Math.ceil(this.value) + '%';
    },
    refillForPrototype() {
      this.value = 100;
      this.paused = false;
      this.updateHud();
      scene.physics.resume();
      scene.showMessage('ENERGY RESTORED', 'Temporary prototype refill. Questions come next!', 1700);
    }
  };
  state.updateHud();
  return state;
}
