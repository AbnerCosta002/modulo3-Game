class Nave extends Entidade {
    #velocidade;
    #mira;
    #energia;
    #energiaMax;
  
    // Controles de rajada e sobrecarga
    #tirosNaRajada = 0;
    #limiteRajada = 3;          // Máximo de tiros antes de sobrecarregar
    #ultimoTiro = 0;
    #intervaloEntreTiros = 100; // Tempo entre cada uma das 3 balas (em ms)
    #tempoSobrecarga = 1000;    // Tempo de espera após o 3º tiro (1 segundo)
    #sobrecarregada = false;
  
    constructor(x, y, l, a, vel, mira, energia) {
      super(x, y, l, a);
      this.#velocidade = vel;
      this.#mira = mira;
      this.#energia = energia;
      this.#energiaMax = energia;
    }
  
    mover(sentido) {
      let novoX = this.getPosX() + sentido.dx * this.#velocidade;
      let novoY = this.getPosY() + sentido.dy * this.#velocidade;
  
      // Limita a posição X entre 0 e a largura da tela menos a largura da nave
      novoX = constrain(novoX, 0, width - this.getLargura());
      // Limita a posição Y entre 0 e a altura da tela menos a altura da nave
      novoY = constrain(novoY, 0, height - this.getAltura());
  
      this.setPosX(novoX);
      this.setPosY(novoY);
    }
  
    atirar() {
      const agora = millis();
  
      // 1. Se estiver sobrecarregada, verifica se o tempo de resfriamento já passou
      if (this.#sobrecarregada) {
        if (agora - this.#ultimoTiro >= this.#tempoSobrecarga) {
          this.#sobrecarregada = false;
          this.#tirosNaRajada = 0; // Reseta o contador para uma nova rajada
        } else {
          return null; // Ainda esfriando a arma, não atira
        }
      }
  
      // 2. Controla a cadência entre as 3 balas da rajada
      if (agora - this.#ultimoTiro >= this.#intervaloEntreTiros) {
        this.#ultimoTiro = agora;
        this.#tirosNaRajada++;
  
        // Se atingiu o 3º tiro, ativa a sobrecarga para o próximo ciclo
        if (this.#tirosNaRajada >= this.#limiteRajada) {
          this.#sobrecarregada = true;
        }
  
        let larguraBala = 6;
        let alturaBala = 15;
        let centroX = this.getPosX() + this.getLargura() / 2 - larguraBala / 2;
  
        // Se mira for 1 (atira para baixo), nasce embaixo da nave; se -1 (cima), nasce no topo
        let posY = (this.#mira === 1)
          ? this.getPosY() + this.getAltura()
          : this.getPosY() - alturaBala;
  
        const novaBala = new Bala(centroX, posY, larguraBala, alturaBala, 7);
        novaBala.dono = this;
        novaBala.direcao = this.#mira || -1; // Define a direção do tiro (-1 ou 1)
        return novaBala;
      }
  
      return null;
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
    isSobrecarregada() { return this.#sobrecarregada; }
  }