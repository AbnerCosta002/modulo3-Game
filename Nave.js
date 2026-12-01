class Nave extends Entidade {
    #velocidade;
    #mira;
    #energia;
    #energiaMax;
    #sprite;
    #dash = new Dash();
    #tempoDano = 0;
    #fimPowerUpTiro = 0;
    #upgradeBoss = false;
  
    // Controles de aceleração por direção contínua
    #ultimaDirX = 0;
    #ultimaDirY = 0;
    #inicioDirecao = 0;
  
    // Controles de rajada e sobrecarga
    #tirosNaRajada = 0;
    #limiteRajada = 4;          // Máximo de tiros antes de sobrecarregar
    #ultimoTiro = 0;
    #intervaloEntreTiros = 100; // Tempo entre cada uma das balas (em ms)
    #tempoSobrecarga = 900;      // Tempo de espera após a rajada (0.9s)
    #sobrecarregada = false;
  
    constructor(x, y, l, a, vel, mira, energia, sprite = null) {
      super(x, y, l, a);
      this.#velocidade = vel;
      this.#mira = mira;
      this.#energia = energia;
      this.#energiaMax = energia;
      this.#sprite = sprite;
    }
  
    receberDano(quantidade) {
        // Se o Dash estiver ativo, a nave fica invencível e ignora o dano
        if (this.#dash.isAtivo()) return;
    
        this.#energia = max(0, this.#energia - quantidade);
        this.#tempoDano = millis();
    }
  
    show() {
      if (this.#sprite) {
        push();
        translate(this.getPosX() + this.getLargura() / 2, this.getPosY() + this.getAltura() / 2);
        if (this.#mira === 1) {
          rotate(PI);
        }
        imageMode(CENTER);
  
        // Prioridade 1: Piscar vermelho por 200ms após receber dano
        if (millis() - this.#tempoDano < 200) {
          if (frameCount % 4 < 2) {
            tint(255, 50, 50); // Vermelho intenso
          } else {
            tint(255, 180, 180); // Flash claro para contraste
          }
        } 
        // Prioridade 2: Efeito azul ciano durante o Dash
        else if (this.#dash.isAtivo()) {
          if (frameCount % 4 < 2) {
            tint(100, 230, 255, 180);
          } else {
            tint(255, 100);
          }
        }
  
        let escala = 2.3;
        image(
          this.#sprite,
          0,
          0,
          this.getLargura() * escala,
          this.getAltura() * escala
        );
        pop();
      } else {
        super.show();
      }
    }
  
    mover(sentido) {
      // Atualiza a detecção de duplo clique e o tempo do dash
      this.#dash.atualizar(sentido);
  
      // 1. Verifica se a nave parou ou mudou de direção
      if (sentido.dx === 0 && sentido.dy === 0) {
        this.#ultimaDirX = 0;
        this.#ultimaDirY = 0;
        this.#inicioDirecao = millis();
      } else if (sentido.dx !== this.#ultimaDirX || sentido.dy !== this.#ultimaDirY) {
        this.#ultimaDirX = sentido.dx;
        this.#ultimaDirY = sentido.dy;
        this.#inicioDirecao = millis();
      }
  
      // 2. Acelera 50% se estiver segurando a mesma direção por mais de 1 segundo (1000ms)
      let segurandoMesmaDirecao = (sentido.dx !== 0 || sentido.dy !== 0) && (millis() - this.#inicioDirecao >= 300);
      let velAtual = segurandoMesmaDirecao ? this.#velocidade * 1.4 : this.#velocidade;
  
      let novoX, novoY;
  
      if (this.#dash.isAtivo()) {
        // Se estiver no meio do dash, usa a velocidade e direção do impulso
        novoX = this.getPosX() + this.#dash.getDirX() * this.#dash.getVelocidade();
        novoY = this.getPosY() + this.#dash.getDirY() * this.#dash.getVelocidade();
      } else {
        // Movimento normal ou acelerado
        novoX = this.getPosX() + sentido.dx * velAtual;
        novoY = this.getPosY() + sentido.dy * velAtual;
      }
  
      // Mantém a nave dentro dos limites da tela
      novoX = constrain(novoX, 0, width - this.getLargura());
      novoY = constrain(novoY, 0, height - this.getAltura());
  
      this.setPosX(novoX);
      this.setPosY(novoY);
    }
  
    ativarTiroEspecial(duracao = 5000) {
      this.#fimPowerUpTiro = millis() + duracao;
    }
  
    temTiroEspecial() {
      return millis() < this.#fimPowerUpTiro;
    }
  
    getTempoRestanteTiro() {
      return max(0, (this.#fimPowerUpTiro - millis()) / 1000);
    }
  
    atirar() {
      const agora = millis();
      const modoBola = this.temTiroEspecial();
  
      // No modo plasma, intervalo maior entre tiros (350ms) e sem sobrecarga
      let intervalo = modoBola ? 350 : this.#intervaloEntreTiros;
  
      if (!modoBola && this.#sobrecarregada) {
        if (agora - this.#ultimoTiro >= this.#tempoSobrecarga) {
          this.#sobrecarregada = false;
          this.#tirosNaRajada = 0;
        } else {
          return null;
        }
      }
  
      if (agora - this.#ultimoTiro >= intervalo) {
        this.#ultimoTiro = agora;
  
        if (!modoBola) {
          this.#tirosNaRajada++;
          if (this.#tirosNaRajada >= this.#limiteRajada) {
            this.#sobrecarregada = true;
          }
        }
  
        // Define tamanho, velocidade, dano e visual conforme o modo ativo

        let velNormal  = this.#upgradeBoss ? 17 : 12;
        let danoNormal = this.#upgradeBoss ? 20 : 10;

        let larguraBala = modoBola ? 26 : (this.#upgradeBoss ? 8 : 6);
        let alturaBala  = modoBola ? 26 : (this.#upgradeBoss ? 20 : 15);
        let velBala     = modoBola ? 7  : velNormal;
        let danoBala    = modoBola ? 45 : danoNormal;
        let tipoBala    = modoBola ? "bola" : "normal";
  
        let centroX = this.getPosX() + this.getLargura() / 2 - larguraBala / 2;
        let posY = (this.#mira === 1)
          ? this.getPosY() + this.getAltura()
          : this.getPosY() - alturaBala;
  
        const novaBala = new Bala(centroX, posY, larguraBala, alturaBala, velBala, danoBala, tipoBala);
        novaBala.dono = this;
        novaBala.direcao = this.#mira || -1;
  
        return novaBala;
      }
  
      return null;
    }

    aplicarUpgradeBoss() {
        this.#upgradeBoss = true;
        this.#limiteRajada = 6;        // Aumenta a rajada de 4 para 6 tiros antes de sobrecarregar
        this.#intervaloEntreTiros = 75; // Atira mais rápido
      }
    
      temUpgradeBoss() {
        return this.#upgradeBoss;
      }
  
    // SETTERS
    setVelocidade(v) { this.#velocidade = v; }
    setMira(m) { this.#mira = m; }
    setEnergia(x) { this.#energia = x; }
  
    // GETTERS
    getVelocidade() { return this.#velocidade; }
    getMira() { return this.#mira; }
    getEnergia() { return this.#energia; }
    getEnergiaMax() { return this.#energiaMax; }
    getDash() { return this.#dash; }
    isSobrecarregada() { return this.#sobrecarregada; }
    isAcelerada() { return (this.#ultimaDirX !== 0 || this.#ultimaDirY !== 0) && (millis() - this.#inicioDirecao >= 1000); }
  }