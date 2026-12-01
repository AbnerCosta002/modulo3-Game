class TelaInicial {
    mostrar(fundo) {
      fundo.atualizarEMostrar();
  
      push();
      textAlign(CENTER, CENTER);
  
      // Título do jogo
      drawingContext.shadowBlur = 20;
      drawingContext.shadowColor = "rgb(0, 200, 255)";
      fill(255);
      textSize(56);
      textStyle(BOLD);
      text("BATALHA ESPACIAL", width / 2, 140);
      drawingContext.shadowBlur = 0;
  
      textSize(18);
      textStyle(NORMAL);
      fill(180, 210, 255);
      text("ESCOLHA O MODO DE JOGO", width / 2, 200);
  
      // Botão 1: Modo História (Co-op 2 Players)
      this.#desenharBotao(
        width / 2 - 175,
        250,
        350,
        70,
        "[1] MODO HISTÓRIA (CO-OP)",
        "2 Jogadores juntos contra inimigos",
        color(0, 230, 140)
      );
  
      // Botão 2: Versus
      this.#desenharBotao(
        width / 2 - 175,
        345,
        350,
        70,
        "[2] VERSUS",
        "1v1 Clássico • 100 HP • Power-ups",
        color(0, 170, 255)
      );
  
      // Botão 3: Versus Morte Súbita
      this.#desenharBotao(
        width / 2 - 175,
        440,
        350,
        70,
        "[3] VERSUS MORTE SÚBITA",
        "1v1 Rápido • 30 HP",
        color(255, 140, 0)
      );
  
      fill(140);
      textSize(14);
      text("Pressione 1, 2 ou 3 (ou clique em um modo) para começar", width / 2, 565);
      pop();
    }
  
    #desenharBotao(x, y, l, a, titulo, subtitulo, corBorda) {
      let hover = mouseX >= x && mouseX <= x + l && mouseY >= y && mouseY <= y + a;
  
      push();
      fill(hover ? color(25, 35, 55, 240) : color(15, 20, 35, 210));
      stroke(corBorda);
      strokeWeight(hover ? 3 : 1.5);
      rect(x, y, l, a, 10);
  
      noStroke();
      textAlign(CENTER, CENTER);
      fill(255);
      textSize(19);
      textStyle(BOLD);
      text(titulo, x + l / 2, y + 25);
  
      fill(180);
      textSize(13);
      textStyle(NORMAL);
      text(subtitulo, x + l / 2, y + 50);
      pop();
    }
  
    verificarClique() {
      if (mouseX >= width / 2 - 175 && mouseX <= width / 2 + 175) {
        if (mouseY >= 250 && mouseY <= 320) return "HISTORIA";
        if (mouseY >= 345 && mouseY <= 415) return "VERSUS";
        if (mouseY >= 440 && mouseY <= 510) return "MORTE_SUBITA";
      }
      return null;
    }
  
    verificarTecla(tecla) {
      if (tecla === "1") return "HISTORIA";
      if (tecla === "2") return "VERSUS";
      if (tecla === "3") return "MORTE_SUBITA";
      return null;
    }
  }