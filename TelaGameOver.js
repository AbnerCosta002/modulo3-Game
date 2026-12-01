class TelaGameOver {
    mostrar(jogadorMorto, fundo) {
      let vencedor = (jogadorMorto === 1) ? 2 : 1;
  
      // Define a cor da tela conforme quem VENCEU:
      // Jogador 1 venceu -> Tela Azul | Jogador 2 venceu -> Tela Verde
      let corFundo = (vencedor === 1)
        ? color(10, 45, 110)   // Azul
        : color(10, 95, 55);   // Verde
  
      let corDestaque = (vencedor === 1)
        ? color(80, 180, 255)  // Azul claro
        : color(80, 255, 150); // Verde neon
  
      background(corFundo);
      fundo.atualizarEMostrar();
  
      // Camada semitransparente para reforçar a cor do vencedor
      fill(red(corFundo), green(corFundo), blue(corFundo), 170);
      noStroke();
      rect(0, 0, width, height);
  
      push();
      textAlign(CENTER, CENTER);
  
      // Título GAME OVER
      drawingContext.shadowBlur = 25;
      drawingContext.shadowColor = corDestaque.toString();
      fill(255);
      textSize(68);
      textStyle(BOLD);
      text("FIM", width / 2, height / 2 - 110);
      drawingContext.shadowBlur = 0;
  
      // Destaque principal para o VENCEDOR
      fill(corDestaque);
      textSize(34);
      text(`VITÓRIA DO JOGADOR ${vencedor}!`, width / 2, height / 2 - 25);
  
      fill(220);
      textSize(18);
      textStyle(NORMAL);
      text(`Jogador ${jogadorMorto} foi destruído`, width / 2, height / 2 + 25);
  
      // Instruções para jogar novamente ou voltar ao menu
      fill(220);
      textSize(16);
      text("Pressione [R] para Jogar Novamente", width / 2, height / 2 + 100);
      text("Pressione [M] para Voltar ao Menu", width / 2, height / 2 + 130);
      pop();
    }
  }