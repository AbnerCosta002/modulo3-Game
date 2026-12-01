class ModoHistoria {
    #n1;
    #n2;
    #hud;
    #municaoJogadores = [];
    #inimigos = [];
    #tirosInimigos = [];
    #powerUps = [];
  
    #fase = 1;
    #pontos = 0;
    #proximoInimigo = 1500;
    #proximoInimigoPesado = 0;
    #proximoPowerUpVida = 12000;
    #proximoPowerUpTiro = 16000;
  
    // Controle de resgate (revive ao fazer +1000 pontos)
    #pontosMorteN1 = null;
    #pontosMorteN2 = null;
  
    // Controle do rasante da Nave-Mãe na Fase 2
    #rasanteBoss = null;
    #pontosGatilhoRasante = null;
    #rasanteExecutado = false;
  
    // Controle da Nave-Mãe (Boss da Fase 3)
    #boss = null;
    #bossDerrotado = false;
    #tempoAvisoUpgrade = 0;
  
    constructor(imgNave1, imgNave2) {
      this.#n1 = new Nave(420, 650, 50, 50, 4, -1, 100, imgNave1);
      this.#n2 = new Nave(730, 650, 50, 50, 4, -1, 100, imgNave2);
      this.#hud = new HUD(this.#n1, this.#n2);
  
      this.#proximoInimigo = millis() + 1000;
      this.#proximoPowerUpVida = millis() + 12000;
      this.#proximoPowerUpTiro = millis() + 16000;
    }
  
    atualizarEMostrar(fundo) {
      fundo.atualizarEMostrar();
  
      const cmd1 = Controles.lerJogador('jogador1');
      const cmd2 = Controles.lerJogador('jogador2');
  
      // 1. Atualiza e desenha jogadores vivos
      if (this.#n1.getEnergia() > 0) {
        this.#n1.show();
        this.#n1.mover(cmd1);
        if (cmd1.tiro) {
          const b1 = this.#n1.atirar();
          if (b1) this.#municaoJogadores.push(b1);
        }
      }
  
      if (this.#n2.getEnergia() > 0) {
        this.#n2.show();
        this.#n2.mover(cmd2);
        if (cmd2.tiro) {
          const b2 = this.#n2.atirar();
          if (b2) this.#municaoJogadores.push(b2);
        }
      }
  
      // 2. Invoca o Boss da Fase 3 uma única vez
      if (this.#fase >= 3 && this.#boss === null && !this.#bossDerrotado) {
        this.#boss = new Boss(800);
        this.#inimigos = []; // Limpa os inimigos menores para a luta contra o chefe
      }
  
      // Só spawna inimigos comuns e pesados se NÃO houver Boss ativo
      if (this.#boss === null) {
        // 2A. Spawn de inimigos comuns (ativos desde a Fase 1)
        let maxInimigosNaTela = 3 + this.#fase;
        if (millis() >= this.#proximoInimigo && this.#inimigos.length < maxInimigosNaTela) {
          let xAleatorio = random(160, width - 200);
          let vidaInimigo = 20 + (this.#fase * 10);
          let velInimigo = 1.2 + (this.#fase * 0.15);
  
          this.#inimigos.push(new Inimigo(xAleatorio, -50, vidaInimigo, velInimigo, 100));
  
          let intervaloSpawn = max(900, 2600 - (this.#fase * 250));
          this.#proximoInimigo = millis() + intervaloSpawn;
        }
  
        // 2B. Spawn de Inimigos Pesados a partir da Fase 2
        if (this.#fase >= 2 && millis() >= this.#proximoInimigoPesado) {
          let pesadosAtivos = this.#inimigos.filter(e => e instanceof InimigoPesado).length;
          let maxPesados = (this.#fase >= 4) ? 2 : 1;
  
          if (pesadosAtivos < maxPesados) {
            let xAleatorio = random(150, width - 220);
            let vidaPesado = 80 + (this.#fase * 20);
            this.#inimigos.push(new InimigoPesado(xAleatorio, -70, vidaPesado, 300));
          }
  
          this.#proximoInimigoPesado = millis() + random(8000, 13000);
        }
      }
  
      // 3A. Atualiza inimigos comuns e pesados
      for (let i = this.#inimigos.length - 1; i >= 0; i--) {
        let inimigo = this.#inimigos[i];
        inimigo.atualizar();
        inimigo.show();
  
        const tiroInimigo = inimigo.tentarAtirar();
        if (tiroInimigo) this.#tirosInimigos.push(tiroInimigo);
  
        if (this.#n1.getEnergia() > 0 && !this.#n1.getDash().isAtivo() && Colisor.verificar(inimigo, this.#n1)) {
          this.#n1.receberDano(20);
          this.#inimigos.splice(i, 1);
          continue;
        }
        if (this.#n2.getEnergia() > 0 && !this.#n2.getDash().isAtivo() && Colisor.verificar(inimigo, this.#n2)) {
          this.#n2.receberDano(20);
          this.#inimigos.splice(i, 1);
          continue;
        }
  
        if (inimigo.saiuDaTela()) {
          this.#inimigos.splice(i, 1);
        }
      }
  
      // 3B. Atualiza a Nave-Mãe (Boss da Fase 3)
      if (this.#boss !== null) {
        this.#boss.atualizar();
        this.#boss.show();
  
        const lasersBoss = this.#boss.tentarAtirar();
        for (let laser of lasersBoss) {
          this.#tirosInimigos.push(laser);
        }
  
        for (let i = this.#municaoJogadores.length - 1; i >= 0; i--) {
          let bala = this.#municaoJogadores[i];
          if (Colisor.verificar(bala, this.#boss)) {
            let morreu = this.#boss.receberDano(bala.getDano());
            this.#municaoJogadores.splice(i, 1);
  
            if (morreu) {
              this.#pontos += this.#boss.getPontos();
              this.#fase = 1 + floor(this.#pontos / 1000);
              this.#boss = null;
              this.#bossDerrotado = true;
  
              // Aplica o upgrade permanente nas duas naves
              this.#n1.aplicarUpgradeBoss();
              this.#n2.aplicarUpgradeBoss();
              this.#tempoAvisoUpgrade = millis() + 4000;
              break;
            }
          }
        }
      }
  
      // 3C. Evento da Nave-Mãe passando rápido na Fase 2 em pontos aleatórios
      if (this.#fase === 2 && !this.#rasanteExecutado && this.#rasanteBoss === null) {
        if (this.#pontosGatilhoRasante === null) {
          this.#pontosGatilhoRasante = floor(random(1150, 1750));
        }
  
        if (this.#pontos >= this.#pontosGatilhoRasante) {
          this.#rasanteBoss = new AtaqueRasanteBoss();
          this.#rasanteExecutado = true;
        }
      }
  
      if (this.#rasanteBoss !== null) {
        this.#rasanteBoss.atualizar(this.#n1, this.#n2, this.#inimigos, (pts) => {
          this.#pontos += pts;
          this.#fase = 1 + floor(this.#pontos / 1000);
        });
        this.#rasanteBoss.show();
  
        if (this.#rasanteBoss.terminou()) {
          this.#rasanteBoss = null;
        }
      }
  
      // 4. Atualiza tiros dos jogadores e colisão com inimigos e tiros inimigos
      for (let i = this.#municaoJogadores.length - 1; i >= 0; i--) {
        let bala = this.#municaoJogadores[i];
        bala.automover(bala.direcao, "y");
        bala.show();
  
        if (bala.foraDaTela()) {
          this.#municaoJogadores.splice(i, 1);
          continue;
        }
  
        // Colisão com tiros inimigos no ar
        let balaDestruida = false;
        for (let j = this.#tirosInimigos.length - 1; j >= 0; j--) {
          let tiroInimigo = this.#tirosInimigos[j];
          if (Colisor.verificar(bala, tiroInimigo)) {
            this.#tirosInimigos.splice(j, 1);
            if (bala.receberImpacto(1)) {
              this.#municaoJogadores.splice(i, 1);
              balaDestruida = true;
            }
            break;
          }
        }
        if (balaDestruida) continue;
  
        // Colisão com naves inimigas
        for (let k = this.#inimigos.length - 1; k >= 0; k--) {
          let inimigo = this.#inimigos[k];
          if (Colisor.verificar(bala, inimigo)) {
            let morreu = inimigo.receberDano(bala.getDano());
            this.#municaoJogadores.splice(i, 1);
  
            if (morreu) {
              this.#pontos += inimigo.getPontos();
              this.#fase = 1 + floor(this.#pontos / 1000);
              this.#inimigos.splice(k, 1);
            }
            break;
          }
        }
      }
  
      // 5. Atualiza tiros inimigos e colisão com jogadores
      for (let i = this.#tirosInimigos.length - 1; i >= 0; i--) {
        let tiro = this.#tirosInimigos[i];
        tiro.automover(tiro.direcao, "y");
        tiro.show();
  
        if (tiro.foraDaTela()) {
          this.#tirosInimigos.splice(i, 1);
          continue;
        }
  
        if (this.#n1.getEnergia() > 0 && !this.#n1.getDash().isAtivo() && Colisor.verificar(tiro, this.#n1)) {
          this.#n1.receberDano(tiro.getDano());
          this.#tirosInimigos.splice(i, 1);
        } else if (this.#n2.getEnergia() > 0 && !this.#n2.getDash().isAtivo() && Colisor.verificar(tiro, this.#n2)) {
          this.#n2.receberDano(tiro.getDano());
          this.#tirosInimigos.splice(i, 1);
        }
      }
  
      // 6. Gerencia morte e resgate de jogadores por +1000 pontos
      this.#verificarMorteERevive();
  
      // 7. Power-ups, cabeçalho e HUD
      this.#atualizarPowerUps();
      this.#desenharInfoFase();
      this.#hud.mostrar();
    }
  
    #verificarMorteERevive() {
      if (this.#n1.getEnergia() <= 0 && this.#pontosMorteN1 === null) {
        this.#pontosMorteN1 = this.#pontos;
      }
  
      if (this.#n2.getEnergia() <= 0 && this.#pontosMorteN2 === null) {
        this.#pontosMorteN2 = this.#pontos;
      }
  
      if (this.#pontosMorteN1 !== null && this.#n2.getEnergia() > 0) {
        if (this.#pontos - this.#pontosMorteN1 >= 1000) {
          this.#n1.setEnergia(this.#n1.getEnergiaMax());
          this.#n1.setPosX(420);
          this.#n1.setPosY(650);
          this.#pontosMorteN1 = null;
        }
      }
  
      if (this.#pontosMorteN2 !== null && this.#n1.getEnergia() > 0) {
        if (this.#pontos - this.#pontosMorteN2 >= 1000) {
          this.#n2.setEnergia(this.#n2.getEnergiaMax());
          this.#n2.setPosX(730);
          this.#n2.setPosY(650);
          this.#pontosMorteN2 = null;
        }
      }
    }
  
    #atualizarPowerUps() {
      if (millis() >= this.#proximoPowerUpVida) {
        this.#powerUps.push(new PowerUpVida(2.5, 25));
        this.#proximoPowerUpVida = millis() + random(15000, 22000);
      }
  
      if (millis() >= this.#proximoPowerUpTiro) {
        this.#powerUps.push(new PowerUpTiro(2.8, 5000));
        this.#proximoPowerUpTiro = millis() + random(18000, 25000);
      }
  
      for (let i = this.#powerUps.length - 1; i >= 0; i--) {
        let item = this.#powerUps[i];
        item.atualizar();
        item.show();
  
        if (item.saiuDaTela()) {
          this.#powerUps.splice(i, 1);
          continue;
        }
  
        let coletor = null;
        if (this.#n1.getEnergia() > 0 && Colisor.verificar(item, this.#n1)) coletor = this.#n1;
        else if (this.#n2.getEnergia() > 0 && Colisor.verificar(item, this.#n2)) coletor = this.#n2;
  
        if (coletor) {
          if (item instanceof PowerUpVida) {
            coletor.setEnergia(min(coletor.getEnergia() + item.getCura(), coletor.getEnergiaMax()));
          } else if (item instanceof PowerUpTiro) {
            coletor.ativarTiroEspecial(item.getDuracao());
          }
          this.#powerUps.splice(i, 1);
        }
      }
    }
  
    #desenharInfoFase() {
      push();
      fill(255);
      textSize(18);
      textStyle(BOLD);
      textAlign(LEFT, TOP);
      text(`FASE ${this.#fase}`, 25, 20);
  
      textAlign(RIGHT, TOP);
      fill(0, 230, 140);
      text(`PONTOS: ${this.#pontos}`, width - 25, 20);
  
      // Progresso para reviver parceiro abatido
      if (this.#pontosMorteN1 !== null && this.#n2.getEnergia() > 0) {
        let acumulado = this.#pontos - this.#pontosMorteN1;
        textAlign(CENTER, TOP);
        fill(80, 190, 255);
        textSize(15);
        text(`REVIVER JOGADOR 1: ${acumulado} / 1000 PTS`, width / 2, 22);
      } else if (this.#pontosMorteN2 !== null && this.#n1.getEnergia() > 0) {
        let acumulado = this.#pontos - this.#pontosMorteN2;
        textAlign(CENTER, TOP);
        fill(80, 255, 150);
        textSize(15);
        text(`REVIVER JOGADOR 2: ${acumulado} / 1000 PTS`, width / 2, 22);
      }
  
      // Aviso de upgrade após derrotar o Boss
      if (millis() < this.#tempoAvisoUpgrade) {
        textAlign(CENTER, CENTER);
        drawingContext.shadowBlur = 15;
        drawingContext.shadowColor = "rgb(0, 255, 180)";
        fill(0, 255, 180);
        textSize(24);
        text("UPGRADE DE ARMAS ATIVADO! (+DANO E +VELOCIDADE)", width / 2, 110);
        drawingContext.shadowBlur = 0;
      }
  
      pop();
    }
  
    isDerrota() {
      return this.#n1.getEnergia() <= 0 && this.#n2.getEnergia() <= 0;
    }
  
    getPontos() {
      return this.#pontos;
    }
  }