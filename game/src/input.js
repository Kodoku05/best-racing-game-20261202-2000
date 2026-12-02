export class Input {
  constructor(canvas, gesture) {
    this.keys = new Set(); this.pressed = new Set(); this.mouse = { x:640,y:360,down:false,clicked:false };
    addEventListener('keydown', e => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab'].includes(e.code)) e.preventDefault();
      if (!this.keys.has(e.code)) this.pressed.add(e.code);
      this.keys.add(e.code); gesture();
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => { this.keys.clear(); this.mouse.down=false; });
    canvas.addEventListener('pointermove',e=>{ const b=canvas.getBoundingClientRect(); this.mouse.x=(e.clientX-b.left)*1280/b.width;this.mouse.y=(e.clientY-b.top)*720/b.height; });
    canvas.addEventListener('pointerdown',e=>{const b=canvas.getBoundingClientRect();this.mouse.x=(e.clientX-b.left)*1280/b.width;this.mouse.y=(e.clientY-b.top)*720/b.height;this.mouse.down=true;this.mouse.clicked=true;canvas.setPointerCapture(e.pointerId);gesture();});
    addEventListener('pointerup',()=>this.mouse.down=false);
  }
  down(...codes) { return codes.some(c=>this.keys.has(c)); }
  hit(code) { return this.pressed.has(code); }
  end() { this.pressed.clear();this.mouse.clicked=false; }
  driving(car,camera) {
    let steer=Number(this.down('ArrowRight','KeyD'))-Number(this.down('ArrowLeft','KeyA'));
    let throttle=Number(this.down('ArrowUp','KeyW')),brake=Number(this.down('ArrowDown','KeyS'));
    if(this.mouse.down){const dx=(this.mouse.x-640)/camera.zoom+camera.x-car.x,dy=(this.mouse.y-360)/camera.zoom+camera.y-car.y;let d=Math.atan2(Math.sin(Math.atan2(dy,dx)-car.heading),Math.cos(Math.atan2(dy,dx)-car.heading));steer=Math.max(-1,Math.min(1,d*2));throttle=1;brake=Math.abs(d)>1.3?.45:0;}
    return {steer,throttle,brake,drift:this.down('Space'),boost:this.down('ShiftLeft','ShiftRight')};
  }
}
