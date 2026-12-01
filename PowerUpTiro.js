class PowerUpTiro extends Entidade {
    #velocidade;
    #duracaoEfeito;
    #yBase;
    #tempoNascimento;
  
    constructor(velocidade = 2.8, duracaoEfeito = 5000) {
      // Nasce fora da borda direita (width + 35) na faixa central da arena
      let yInicial = random(220, height - 220);
      super(width + 35, yInicial, 34, 34);
  
      this.#velocidade = velocidade;
      this.#duracaoEfeito = duracaoEfeito;
      this.#yBase = yInicial;
      this.#tempoNascimento = millis();
    }
  
    atualizar() {
      // Move da direita para a esquerda
      this.setPosX(this.getPosX() - this.#velocidade);
  
      // Ondulação vertical suave
      let deslocamentoY = sin((millis() - this.#tempoNascimento) * 0.006) * 14;
      this.setPosY(this.#yBase + deslocamentoY);
    }
  
    show() {
      push();
      let cx = this.getPosX() + this.getLargura() / 2;
      let cy = this.getPosY() + this.getAltura() / 2;
  
      // Brilho neon laranja/dourado
      drawingContext.shadowBlur = 16;
      drawingContext.shadowColor = "rgb(255, 140, 0)";
  
      // Anel externo
      noFill();
      stroke(255, 160, 0);
      strokeWeight(2.5);
      circle(cx, cy, this.getLargura());
  
      // Núcleo de energia (esfera brilhante)
      fill(255, 90, 0, 210);
      noStroke();
      circle(cx, cy, 18);
  
      fill(255, 240, 150);
      circle(cx, cy, 8);
      pop();
    }
  
    saiuDaTela() {
      // Saiu pela borda esquerda
      return this.getPosX() < -this.getLargura();
    }
  
    getDuracao() {
      return this.#duracaoEfeito;
    }
  }