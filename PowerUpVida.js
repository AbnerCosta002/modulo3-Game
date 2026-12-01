class PowerUpVida extends Entidade {
    #velocidade;
    #cura;
    #yBase;
    #tempoNascimento;
  
    constructor(velocidade = 2.5, cura = 25) {
      // Nasce fora da borda esquerda (-35) e numa faixa central vertical (entre 220 e height - 220)
      // para que ambos os jogadores tenham chance justa de disputar o item
      let yInicial = random(220, height - 220);
      super(-35, yInicial, 32, 32);
  
      this.#velocidade = velocidade;
      this.#cura = cura;
      this.#yBase = yInicial;
      this.#tempoNascimento = millis();
    }
  
    atualizar() {
      // Move da esquerda para a direita
      this.setPosX(this.getPosX() + this.#velocidade);
  
      // Leve ondulação vertical suave para destacar o item no espaço
      let deslocamentoY = sin((millis() - this.#tempoNascimento) * 0.005) * 12;
      this.setPosY(this.#yBase + deslocamentoY);
    }
  
    show() {
      push();
      let cx = this.getPosX() + this.getLargura() / 2;
      let cy = this.getPosY() + this.getAltura() / 2;
  
      // Brilho neon verde
      drawingContext.shadowBlur = 15;
      drawingContext.shadowColor = "rgb(0, 255, 130)";
  
      // Cápsula/anel externo
      noFill();
      stroke(0, 255, 130);
      strokeWeight(2.5);
      circle(cx, cy, this.getLargura());
  
      // Fundo escuro translúcido
      fill(10, 35, 25, 200);
      noStroke();
      circle(cx, cy, this.getLargura() - 4);
  
      // Cruz de vida no centro
      fill(0, 255, 130);
      rectMode(CENTER);
      rect(cx, cy, 16, 5, 2); // Barra horizontal
      rect(cx, cy, 5, 16, 2); // Barra vertical
      pop();
    }
  
    saiuDaTela() {
      return this.getPosX() > width + this.getLargura();
    }
  
    getCura() {
      return this.#cura;
    }
  }