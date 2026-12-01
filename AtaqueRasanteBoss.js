class AtaqueRasanteBoss {
    #lado;            // "ESQUERDA" ou "DIREITA"
    #xNave;
    #yNave;
    #larguraNave = 170;
    #alturaNave = 80;
    #velocidadeY = 16; // Passagem bem rápida de cima para baixo
    #alturaLaser = 34;
  
    #tempoCriacao;
    #tempoAviso = 950; // 0.95s de alerta antes de descer
  
    // Evita que o mesmo jogador tome 50 de dano várias vezes na mesma passagem
    #atingiuN1 = false;
    #atingiuN2 = false;
  
    constructor() {
      this.#lado = random(["ESQUERDA", "DIREITA"]);
      this.#xNave = (this.#lado === "ESQUERDA") ? 20 : width - this.#larguraNave - 20;
      this.#yNave = -this.#alturaNave - 20;
      this.#tempoCriacao = millis();
    }
  
    isEmAviso() {
      return millis() - this.#tempoCriacao < this.#tempoAviso;
    }
  
    atualizar(n1, n2, inimigos, aoDestruirInimigo) {
      // Etapa 1: Apenas aguarda o tempo de alerta acabar
      if (this.isEmAviso()) return;
  
      // Etapa 2: Nave-Mãe rasga a tela de cima para baixo em alta velocidade
      this.#yNave += this.#velocidadeY;
  
      // Calcula a faixa vertical atual do feixe laser que atravessa a tela toda
      let laserTopo = this.#yNave + this.#alturaNave / 2 - this.#alturaLaser / 2;
      let laserBase = laserTopo + this.#alturaLaser;
  
      // 1. Destrói todos os inimigos comuns e pesados na linha do laser
      for (let i = inimigos.length - 1; i >= 0; i--) {
        let ini = inimigos[i];
        let iniTopo = ini.getPosY();
        let iniBase = ini.getPosY() + ini.getAltura();
  
        if (iniBase >= laserTopo && iniTopo <= laserBase) {
          aoDestruirInimigo(ini.getPontos());
          inimigos.splice(i, 1);
        }
      }
  
      // 2. Verifica dano de 50 nos jogadores (ignora se estiver usando Dash!)
      if (!this.#atingiuN1 && n1.getEnergia() > 0 && !n1.getDash().isAtivo()) {
        if (this.#colidiuComFaixa(n1, laserTopo, laserBase)) {
          n1.receberDano(50);
          this.#atingiuN1 = true;
        }
      }
  
      if (!this.#atingiuN2 && n2.getEnergia() > 0 && !n2.getDash().isAtivo()) {
        if (this.#colidiuComFaixa(n2, laserTopo, laserBase)) {
          n2.receberDano(50);
          this.#atingiuN2 = true;
        }
      }
    }
  
    #colidiuComFaixa(nave, laserTopo, laserBase) {
      let naveTopo = nave.getPosY();
      let naveBase = nave.getPosY() + nave.getAltura();
      return naveBase >= laserTopo && naveTopo <= laserBase;
    }
  
    show() {
      push();
  
      // ETAPA 1: Alerta visual na lateral escolhida
      if (this.isEmAviso()) {
        let pisca = frameCount % 8 < 4;
        let xAlerta = (this.#lado === "ESQUERDA") ? 105 : width - 105;
  
        // Faixa vertical de aviso translúcida no caminho da nave
        noStroke();
        fill(255, 30, 90, pisca ? 45 : 15);
        rect(this.#xNave, 0, this.#larguraNave, height);
  
        // Texto de alerta piscando
        drawingContext.shadowBlur = 15;
        drawingContext.shadowColor = "rgb(255, 30, 90)";
        fill(pisca ? color(255, 230, 240) : color(255, 50, 110));
        textAlign(CENTER, TOP);
        textSize(16);
        textStyle(BOLD);
        text("⚠ ALERTA: USE O DASH! ⚠", xAlerta, 65);
        drawingContext.shadowBlur = 0;
  
        pop();
        return;
      }
  
      // ETAPA 2: Desenha o feixe laser atravessando toda a largura da tela
      let centroY = this.#yNave + this.#alturaNave / 2;
  
      drawingContext.shadowBlur = 28;
      drawingContext.shadowColor = "rgb(255, 20, 110)";
  
      // Halo externo do laser
      noStroke();
      fill(255, 30, 100, 190);
      rect(0, centroY - this.#alturaLaser / 2, width, this.#alturaLaser);
  
      // Núcleo branco incandescente do laser
      fill(255, 245, 250);
      rect(0, centroY - this.#alturaLaser * 0.22, width, this.#alturaLaser * 0.44);
  
      // Desenha a silhueta da Nave-Mãe passando na lateral
      let x = this.#xNave;
      let y = this.#yNave;
      let w = this.#larguraNave;
      let h = this.#alturaNave;
      let cx = x + w / 2;
      let cy = y + h / 2;
  
      fill(75, 15, 110);
      stroke(230, 90, 255);
      strokeWeight(3);
  
      beginShape();
      vertex(x + 20, y);
      vertex(x + w - 20, y);
      vertex(x + w, cy);
      vertex(x + w - 30, y + h - 10);
      vertex(cx, y + h);
      vertex(x + 30, y + h - 10);
      vertex(x, cy);
      endShape(CLOSE);
  
      // Canhão lateral disparando o feixe
      noStroke();
      fill(255, 120, 220);
      circle(cx, cy, 34);
      fill(255);
      circle(cx, cy, 16);
  
      pop();
    }
  
    terminou() {
      return this.#yNave > height + this.#alturaNave;
    }
  }