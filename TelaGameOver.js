class TelaGameOver {
    mostrar(resultado, fundo, pontos = 0) {
      // CASO 1: Derrota no Modo História (Co-op) -> Tela Vermelha
      if (resultado === "HISTORIA") {
        let corFundo = color(120, 15, 25);      // Vermelho escuro
        let corDestaque = color(255, 80, 95);   // Vermelho neon
  
        background(corFundo);
        fundo.atualizarEMostrar();
  
        fill(red(corFundo), green(corFundo), blue(corFundo), 175);
        noStroke();
        rect(0, 0, width, height);
  
        push();
        textAlign(CENTER, CENTER);
  
        drawingContext.shadowBlur = 25;
        drawingContext.shadowColor = corDestaque.toString();
        fill(255);
        textSize(68);
        textStyle(BOLD);
        text("GAME OVER", width / 2, height / 2 - 110);
        drawingContext.shadowBlur = 0;
  
        fill(corDestaque);
        textSize(32);
        text("O ESQUADÂO FOI OBLITERADO!", width / 2, height / 2 - 25);
  
        fill(235);
        textSize(20);
        textStyle(NORMAL);
        text(`Pontuação Final: ${pontos} pts`, width / 2, height / 2 + 25);
  
        fill(220);
        textSize(16);
        text("Pressione [R] para Jogar Novamente", width / 2, height / 2 + 100);
        text("Pressione [M] para Voltar ao Menu", width / 2, height / 2 + 130);
        pop();
        return;
      }
  
      // CASO 2: Modos Versus / Morte Súbita -> Cor de quem venceu (Azul ou Verde)
      let vencedor = (resultado === 1) ? 2 : 1;
  
      let corFundo = (vencedor === 1)
        ? color(10, 45, 110)   // Azul
        : color(10, 95, 55);   // Verde
  
      let corDestaque = (vencedor === 1)
        ? color(80, 180, 255)  // Azul claro
        : color(80, 255, 150); // Verde neon
  
      background(corFundo);
      fundo.atualizarEMostrar();
  
      fill(red(corFundo), green(corFundo), blue(corFundo), 170);
      noStroke();
      rect(0, 0, width, height);
  
      push();
      textAlign(CENTER, CENTER);
  
      drawingContext.shadowBlur = 25;
      drawingContext.shadowColor = corDestaque.toString();
      fill(255);
      textSize(68);
      textStyle(BOLD);
      text("GAME OVER", width / 2, height / 2 - 110);
      drawingContext.shadowBlur = 0;
  
      fill(corDestaque);
      textSize(34);
      text(`VITÓRIA DO JOGADOR ${vencedor}!`, width / 2, height / 2 - 25);
  
      fill(220);
      textSize(18);
      textStyle(NORMAL);
      text(`Jogador ${resultado} foi destruído`, width / 2, height / 2 + 25);
  
      fill(220);
      textSize(16);
      text("Pressione [R] para Jogar Novamente", width / 2, height / 2 + 100);
      text("Pressione [M] para Voltar ao Menu", width / 2, height / 2 + 130);
      pop();
    }
  }