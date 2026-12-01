class Boss extends Entidade {
    #energia;
    #energiaMax;
    #yParada = 75;
    #velocidadeDescida = 1.2;
    #proximoAtaque = 0;
    #anguloBase = 0;
    #tempoDano = 0;
    #pontos = 1500;
  
    constructor(vida = 800) {
      // Nasce centralizada acima da tela
      super(width / 2 - 110, -110, 220, 95);
      this.#energia = vida;
      this.#energiaMax = vida;
      this.#proximoAtaque = millis() + 2000;
    }
  
    atualizar() {
      // Desce até a posição fixa no topo da tela e para lá
      if (this.getPosY() < this.#yParada) {
        this.setPosY(this.getPosY() + this.#velocidadeDescida);
      }
    }
  
    // Retorna um ARRAY de lasers disparados para vários ângulos
    tentarAtirar() {
      // Só começa a atirar depois de estacionar no topo
      if (this.getPosY() < this.#yParada) return [];
  
      if (millis() >= this.#proximoAtaque) {
        // Atira mais rápido quando está com menos de 50% de vida (modo fúria)
        let modoFuria = this.#energia <= this.#energiaMax * 0.5;
        this.#proximoAtaque = millis() + (modoFuria ? 950 : 1400);
  
        let lasers = [];
        let cx = this.getPosX() + this.getLargura() / 2;
        let cy = this.getPosY() + this.getAltura() - 10;
  
        // Dispara 9 lasers em leque amplo (do canto esquerdo até o canto direito)
        let quantidade = modoFuria ? 11 : 9;
        let anguloInicial = radians(20) + sin(this.#anguloBase) * radians(12);
        let anguloFinal   = radians(160) + sin(this.#anguloBase) * radians(12);
        this.#anguloBase += 0.7;
  
        for (let i = 0; i < quantidade; i++) {
          let angulo = map(i, 0, quantidade - 1, anguloInicial, anguloFinal);
          let vel = modoFuria ? 7.5 : 6;
  
          const laser = new Bala(cx - 4, cy, 8, 24, vel, 15, "laser");
          laser.dono = this;
          laser.direcao = 1;
          laser.vx = cos(angulo) * vel;
          laser.vy = sin(angulo) * vel;
  
          lasers.push(laser);
        }
  
        return lasers;
      }
  
      return [];
    }
  
    receberDano(qtd) {
      this.#energia = max(0, this.#energia - qtd);
      this.#tempoDano = millis();
      return this.#energia <= 0;
    }
  
    show() {
      push();
      let x = this.getPosX();
      let y = this.getPosY();
      let w = this.getLargura();
      let h = this.getAltura();
      let cx = x + w / 2;
      let cy = y + h / 2;
  
      let levandoDano = (millis() - this.#tempoDano < 100);
      let modoFuria = this.#energia <= this.#energiaMax * 0.5;
  
      drawingContext.shadowBlur = 25;
      drawingContext.shadowColor = levandoDano
        ? "rgb(255, 255, 255)"
        : (modoFuria ? "rgb(255, 40, 40)" : "rgb(200, 30, 255)");
  
      // Casco principal da Nave-Mãe
      fill(levandoDano ? color(255, 220, 240) : color(75, 15, 110));
      stroke(modoFuria ? color(255, 70, 70) : color(220, 90, 255));
      strokeWeight(3);
  
      beginShape();
      vertex(x + 25, y);              // Topo esquerdo
      vertex(x + w - 25, y);          // Topo direito
      vertex(x + w, cy);              // Asa direita
      vertex(x + w - 40, y + h - 12); // Base direita
      vertex(cx, y + h);              // Canhão central inferior
      vertex(x + 40, y + h - 12);     // Base esquerda
      vertex(x, cy);                  // Asa esquerda
      endShape(CLOSE);
  
      // Canhões laterais
      fill(140, 30, 170);
      rect(x + 35, y + h - 22, 16, 22, 4);
      rect(x + w - 51, y + h - 22, 16, 22, 4);
  
      // Núcleo energético central
      noStroke();
      fill(modoFuria ? color(255, 50, 50) : color(255, 100, 230));
      ellipse(cx, cy, 54, 28);
      fill(255);
      ellipse(cx, cy, 24, 12);
  
      // Barra de vida gigante no topo da tela
      drawingContext.shadowBlur = 0;
      let barraW = 460;
      let barraX = width / 2 - barraW / 2;
      let barraY = 48;
  
      fill(20, 10, 30, 220);
      stroke(220, 90, 255);
      strokeWeight(1.5);
      rect(barraX, barraY, barraW, 12, 6);
  
      noStroke();
      fill(modoFuria ? color(255, 50, 70) : color(210, 60, 255));
      rect(barraX + 2, barraY + 2, (barraW - 4) * (this.#energia / this.#energiaMax), 8, 4);
  
      fill(255);
      textAlign(CENTER, BOTTOM);
      textSize(12);
      textStyle(BOLD);
      text("NAVE-MÃE IMPERIAL", width / 2, barraY - 3);
  
      pop();
    }
  
    getPontos() {
      return this.#pontos;
    }
  }