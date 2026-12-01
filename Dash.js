class Dash {
    // Configurações
    #velocidadeDash = 15;      // Velocidade durante o dash
    #duracao = 140;            // Quanto tempo o impulso dura (em ms)
    #cooldown = 2500;          // Tempo de recarga após usar (2.5 segundos)
    #janelaDuploClique = 250;  // Tempo máximo entre os 2 toques na tecla (em ms)
  
    // Estados internos
    #ativo = false;
    #inicioDash = 0;
    #ultimoUso = -9999;        // Começa pronto para usar logo no início do jogo
    #dirX = 0;
    #dirY = 0;
  
    // Rastreamento de toque duplo
    #ultimoDx = 0;
    #ultimoDy = 0;
    #ultimaDirecaoTecla = "";
    #ultimoTempoTecla = 0;
  
    atualizar(sentido) {
      const agora = millis();
  
      // 1. Se o dash está acontecendo agora, verifica se já acabou a duração
      if (this.#ativo) {
        if (agora - this.#inicioDash >= this.#duracao) {
          this.#ativo = false;
        } else {
          return; // Mantém o dash ativo sem ler novos comandos
        }
      }
  
      // 2. Detecta quando uma tecla de direção acabou de ser pressionada (borda de subida)
      let teclaAtual = "";
      if (sentido.dx === -1 && this.#ultimoDx !== -1) teclaAtual = "ESQUERDA";
      else if (sentido.dx === 1 && this.#ultimoDx === 0) teclaAtual = "DIREITA";
      else if (sentido.dy === -1 && this.#ultimoDy === 0) teclaAtual = "CIMA";
      else if (sentido.dy === 1 && this.#ultimoDy === 0) teclaAtual = "BAIXO";
  
      // Atualiza o estado anterior das teclas para o próximo frame
      this.#ultimoDx = sentido.dx;
      this.#ultimoDy = sentido.dy;
  
      // 3. Se houve um novo toque de tecla, verifica se foi duplo clique na mesma direção
      if (teclaAtual !== "") {
        const mesmoSentido = (teclaAtual === this.#ultimaDirecaoTecla);
        const dentroDoTempo = (agora - this.#ultimoTempoTecla <= this.#janelaDuploClique);
  
        if (mesmoSentido && dentroDoTempo && this.estaPronto()) {
          this.#ativar(sentido.dx, sentido.dy, agora);
          this.#ultimaDirecaoTecla = ""; // Reseta para não engatilhar um 3º toque
        } else {
          this.#ultimaDirecaoTecla = teclaAtual;
          this.#ultimoTempoTecla = agora;
        }
      }
    }
  
    #ativar(dx, dy, agora) {
      this.#ativo = true;
      this.#inicioDash = agora;
      this.#ultimoUso = agora;
      this.#dirX = dx;
      this.#dirY = dy;
    }
  
    // Getters para a Nave e para o HUD
    isAtivo() { return this.#ativo; }
    getDirX() { return this.#dirX; }
    getDirY() { return this.#dirY; }
    getVelocidade() { return this.#velocidadeDash; }
  
    estaPronto() {
      return (millis() - this.#ultimoUso) >= this.#cooldown;
    }
  
    // Retorna um valor de 0.0 (acabou de usar) até 1.0 (100% recarregado)
    getProgressoRecarga() {
      if (this.estaPronto()) return 1;
      return constrain((millis() - this.#ultimoUso) / this.#cooldown, 0, 1);
    }
  }