class HUD {
    #nave1;
    #nave2;
  
    constructor(nave1, nave2) {
      this.#nave1 = nave1;
      this.#nave2 = nave2;
    }
  
    mostrar() {
      push();
  
      let posY = height - 50; // Posição na parte inferior com margem para o aviso de sobrecarga
  
      // Barra do Jogador 1 (Canto inferior esquerdo)
      this.#desenharBarra(
        this.#nave1,
        20,
        posY,
        250,
        18,
        "JOGADOR 1",
        false
      );
  
      // Barra do Jogador 2 (Canto inferior direito)
      this.#desenharBarra(
        this.#nave2,
        width - 270,
        posY,
        250,
        18,
        "JOGADOR 2",
        true
      );
  
      pop();
    }
  
    #desenharBarra(nave, x, y, largura, altura, titulo, inverter) {
      let energiaAtual = constrain(nave.getEnergia(), 0, nave.getEnergiaMax());
      let energiaMax = nave.getEnergiaMax();
      let larguraVida = map(energiaAtual, 0, energiaMax, 0, largura);
      let porcentagem = energiaAtual / energiaMax;
  
      // Define a cor principal baseada na vida
      let corPrincipal;
      if (porcentagem > 0.5) {
        corPrincipal = color(0, 240, 140);   // Verde ciano neon
      } else if (porcentagem > 0.25) {
        corPrincipal = color(255, 200, 0);   // Amarelo energia
      } else {
        corPrincipal = color(255, 45, 75);   // Vermelho crítico
      }
  
      // 1. Título e contador numérico
      fill(240);
      noStroke();
      textSize(13);
      textStyle(BOLD);
  
      if (inverter) {
        textAlign(RIGHT, BOTTOM);
        text(`${titulo}  •  ${energiaAtual}/${energiaMax}`, x + largura, y - 6);
      } else {
        textAlign(LEFT, BOTTOM);
        text(`${titulo}  •  ${energiaAtual}/${energiaMax}`, x, y - 6);
      }
  
      // 2. Fundo escuro semi-transparente
      fill(15, 20, 30, 210);
      noStroke();
      rect(x, y, largura, altura, 6);
  
      // 3. Preenchimento da vida com brilho neon
      if (larguraVida > 0) {
        push();
        drawingContext.shadowBlur = 12;
        drawingContext.shadowColor = corPrincipal.toString();
        fill(corPrincipal);
  
        let posBarraX = inverter ? x + (largura - larguraVida) : x;
        rect(posBarraX, y, larguraVida, altura, 6);
  
        // Reflexo branco suave na metade superior da barra
        drawingContext.shadowBlur = 0;
        fill(255, 255, 255, 55);
        rect(posBarraX, y, larguraVida, altura * 0.4, 6, 6, 0, 0);
        pop();
      }
  
      // 4. Divisórias de segmentos (10 blocos)
      stroke(0, 0, 0, 120);
      strokeWeight(1.5);
      let passos = 10;
      for (let i = 1; i < passos; i++) {
        let linhaX = x + (largura / passos) * i;
        line(linhaX, y + 2, linhaX, y + altura - 2);
      }
  
      // 5. Moldura externa
      noFill();
      stroke(255, 255, 255, 160);
      strokeWeight(1.5);
      rect(x, y, largura, altura, 6);
  
    }
  }