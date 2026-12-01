class InimigoPesado extends Entidade {
    #velocidadeY;
    #velocidadeX = 0;
    #energia;
    #energiaMax;
    #yAlvo;
    #proximaMudancaRota = 0;
    #proximoTiro = 0;
    #tempoDano = 0;
    #pontos;
  
    constructor(x, y, vida = 100, pontos = 300) {
      super(x, y, 74, 64); // Maior que o inimigo comum (44x44)
      this.#energia = vida;
      this.#energiaMax = vida;
      this.#velocidadeY = 1.6;
      this.#pontos = pontos;
  
      // Para perto do meio da tela (entre y = 220 e y = 360)
      this.#yAlvo = random(220, 360);
      this.#proximoTiro = millis() + 1500;
    }
  
    atualizar() {
      // Etapa 1: Desce até alcançar a linha do meio da tela
      if (this.getPosY() < this.#yAlvo) {
        this.setPosY(this.getPosY() + this.#velocidadeY);
        return;
      }
  
      // Etapa 2: Zanza de um lado para o outro de forma imprevisível
      if (millis() >= this.#proximaMudancaRota) {
        // Sorteia uma direção (-1 esquerda, 1 direita, ou 0 breve parada tática)
        let direcoes = [-1, -1, 1, 1, 0];
        let dir = random(direcoes);
        let intensidade = random(1.8, 4.5);
        this.#velocidadeX = dir * intensidade;
  
        // Próxima troca acontece em um tempo aleatório (entre 0.4s e 1.6s)
        this.#proximaMudancaRota = millis() + random(400, 1600);
      }
  
      let novoX = this.getPosX() + this.#velocidadeX;
  
      // Se bater nas bordas laterais da arena, rebate imediatamente para o lado oposto
      if (novoX <= 30) {
        novoX = 30;
        this.#velocidadeX = abs(this.#velocidadeX) || 2.5;
      } else if (novoX >= width - this.getLargura() - 30) {
        novoX = width - this.getLargura() - 30;
        this.#velocidadeX = -(abs(this.#velocidadeX) || 2.5);
      }
  
      this.setPosX(novoX);
    }
  
    tentarAtirar() {
      // Só começa a atirar depois que chega perto da posição de combate
      if (this.getPosY() < this.#yAlvo - 30) return null;
  
      if (millis() >= this.#proximoTiro) {
        this.#proximoTiro = millis() + random(1400, 2500);
  
        let centroX = this.getPosX() + this.getLargura() / 2 - 4;
        let posY = this.getPosY() + this.getAltura();
  
        // Laser mais rápido (vel 10), mais longo (8x32), causando 20 de dano
        const laser = new Bala(centroX, posY, 8, 32, 10, 20, "laser");
        laser.dono = this;
        laser.direcao = 1;
        return laser;
      }
      return null;
    }
  
    receberDano(qtd) {
      this.#energia = max(0, this.#energia - qtd);
      this.#tempoDano = millis();
      return this.#energia <= 0;
    }
  
    show() {
      push();
      let cx = this.getPosX() + this.getLargura() / 2;
      let cy = this.getPosY() + this.getAltura() / 2;
      let w = this.getLargura();
      let h = this.getAltura();
  
      let levandoDano = (millis() - this.#tempoDano < 120);
  
      drawingContext.shadowBlur = 18;
      drawingContext.shadowColor = levandoDano ? "rgb(255, 255, 255)" : "rgb(230, 30, 120)";
  
      // Corpo blindado (Magenta / Roxo escuro)
      fill(levandoDano ? color(255, 220, 240) : color(175, 20, 95));
      stroke(255, 80, 160);
      strokeWeight(2.5);
  
      beginShape();
      vertex(cx, cy + h / 2);               // Ponta frontal do canhão laser
      vertex(cx - w * 0.25, cy + h * 0.2);  // Ombro interno esquerdo
      vertex(cx - w / 2, cy + h * 0.1);     // Ponta da asa esquerda
      vertex(cx - w * 0.4, cy - h / 2);     // Traseira esquerda
      vertex(cx + w * 0.4, cy - h / 2);     // Traseira direita
      vertex(cx + w / 2, cy + h * 0.1);     // Ponta da asa direita
      vertex(cx + w * 0.25, cy + h * 0.2);  // Ombro interno direito
      endShape(CLOSE);
  
      // Reator central pulsante
      noStroke();
      fill(levandoDano ? 255 : color(255, 120, 190));
      circle(cx, cy - 4, 18);
      fill(255);
      circle(cx, cy - 4, 8);
  
      // Barra de vida sempre visível acima do inimigo pesado
      drawingContext.shadowBlur = 0;
      fill(30, 10, 20, 220);
      rect(this.getPosX(), this.getPosY() - 12, w, 6, 3);
      fill(255, 50, 130);
      rect(this.getPosX(), this.getPosY() - 12, w * (this.#energia / this.#energiaMax), 6, 3);
  
      pop();
    }
  
    // Ele nunca sai por baixo da tela, mas mantemos o método para compatibilidade com o loop
    saiuDaTela() {
      return false;
    }
  
    getPontos() {
      return this.#pontos;
    }
  }