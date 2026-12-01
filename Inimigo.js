class Inimigo extends Entidade {
    #velocidadeY;
    #energia;
    #energiaMax;
    #xBase;
    #amplitude;
    #frequencia;
    #fase;
    #proximoTiro;
    #tempoDano = 0;
    #pontos;
  
    constructor(x, y, vida = 30, velocidadeY = 1.3, pontos = 100) {
      super(x, y, 44, 44);
      this.#energia = vida;
      this.#energiaMax = vida;
      this.#velocidadeY = velocidadeY;
      this.#pontos = pontos;
  
      // Parâmetros aleatórios para o balanço horizontal em "S"
      this.#xBase = x;
      this.#amplitude = random(50, 140);      // Quanto abre para os lados
      this.#frequencia = random(0.0018, 0.0035); // Velocidade do balanço
      this.#fase = random(TWO_PI);            // Ponto inicial da onda (cada um balança diferente)
  
      // Primeiro tiro acontece em um momento aleatório para não atirarem todos juntos
      this.#proximoTiro = millis() + random(1000, 2800);
    }
  
    atualizar() {
      // 1. Desce continuamente
      this.setPosY(this.getPosY() + this.#velocidadeY);
  
      // 2. Balança suavemente de um lado para o outro usando seno
      let novoX = this.#xBase + sin(millis() * this.#frequencia + this.#fase) * this.#amplitude;
      novoX = constrain(novoX, 20, width - this.getLargura() - 20);
      this.setPosX(novoX);
    }
  
    tentarAtirar() {
      // Só atira se já tiver entrado visivelmente na tela
      if (this.getPosY() < 10 || this.getPosY() > height - 180) return null;
  
      if (millis() >= this.#proximoTiro) {
        this.#proximoTiro = millis() + random(1800, 3400);
  
        let centroX = this.getPosX() + this.getLargura() / 2 - 3;
        let posY = this.getPosY() + this.getAltura();
  
        const bala = new Bala(centroX, posY, 6, 15, 7, 10, "normal");
        bala.dono = this;
        bala.direcao = 1; // Atira para baixo
        return bala;
      }
      return null;
    }
  
    receberDano(qtd) {
      this.#energia = max(0, this.#energia - qtd);
      this.#tempoDano = millis();
      return this.#energia <= 0; // Retorna true se morreu
    }
  
    show() {
      push();
      let cx = this.getPosX() + this.getLargura() / 2;
      let cy = this.getPosY() + this.getAltura() / 2;
      let w = this.getLargura();
      let h = this.getAltura();
  
      // Pisca branco/vermelho por 120ms ao levar dano
      let levandoDano = (millis() - this.#tempoDano < 120);
  
      drawingContext.shadowBlur = 14;
      drawingContext.shadowColor = levandoDano ? "rgb(255, 255, 255)" : "rgb(255, 110, 0)";
  
      // Corpo principal da nave inimiga (Laranja vibrante)
      fill(levandoDano ? color(255, 220, 200) : color(255, 115, 0));
      stroke(255, 180, 60);
      strokeWeight(2);
  
      beginShape();
      vertex(cx, cy + h / 2);               // Bico apontando para baixo
      vertex(cx - w / 2, cy - h / 4);       // Ponta da asa esquerda
      vertex(cx - w / 4, cy - h / 2);       // Recuo traseiro esquerdo
      vertex(cx + w / 4, cy - h / 2);       // Recuo traseiro direito
      vertex(cx + w / 2, cy - h / 4);       // Ponta da asa direita
      endShape(CLOSE);
  
      // Cabine / Núcleo central
      noStroke();
      fill(levandoDano ? 255 : color(255, 230, 120));
      circle(cx, cy - 3, 12);
  
      // Mini barra de vida acima do inimigo (aparece só se já tomou dano)
      if (this.#energia < this.#energiaMax) {
        drawingContext.shadowBlur = 0;
        fill(40, 20, 10, 200);
        rect(this.getPosX(), this.getPosY() - 10, w, 4, 2);
        fill(255, 130, 0);
        rect(this.getPosX(), this.getPosY() - 10, w * (this.#energia / this.#energiaMax), 4, 2);
      }
  
      pop();
    }
  
    saiuDaTela() {
      return this.getPosY() > height + this.getAltura();
    }
  
    getPontos() {
      return this.#pontos;
    }
  }