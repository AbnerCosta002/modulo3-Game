/**
 * Definição de um projétil para o jogo. Como herda de Entidade ela tem os atributos de Entidade.
 */
class Bala extends Entidade {
    #velocidade;
    #dano;
    #tipo;
    #resistencia;
  
    /**
     * Cria uma nova instância de Bala.
     * @param {number} x - o x da bala no plano 2D em pixel.
     * @param {number} y - o y da bala no plano 2D em pixel.
     * @param {number} l - a largura da bala no plano 2D em pixel.
     * @param {number} a - a altura da bala no plano 2D em pixel.
     * @param {number} velocidade - a velocidade de deslocamento em pixel da bala.
     * @param {number} dano - o dano causado pela bala (padrão 10).
     * @param {string} tipo - visual da bala ("normal" ou "bola").
     */
    constructor(x, y, l, a, velocidade, dano = 10, tipo = "normal") {
      super(x, y, l, a);
      this.#velocidade = velocidade;
      this.#dano = dano;
      this.#tipo = tipo;
      this.#resistencia = (tipo === "bola") ? 2 : 1;
    }
    
    receberImpacto(forca = 1) {
        this.#resistencia -= forca;
        return this.#resistencia <= 0;
    }

    /**
     * Desenha a bala como esfera de plasma se for "bola", ou retângulo padrão se for "normal".
     */
    show() {
        if (this.#tipo === "bola") {
          push();
          let cx = this.getPosX() + this.getLargura() / 2;
          let cy = this.getPosY() + this.getAltura() / 2;
    
          drawingContext.shadowBlur = 15;
          drawingContext.shadowColor = "rgb(255, 120, 0)";
    
          fill(255, 100, 0, 220);
          noStroke();
          circle(cx, cy, this.getLargura());
    
          fill(255, 245, 180);
          circle(cx, cy, this.getLargura() * 0.5);
          pop();
        } else if (this.#tipo === "laser") {
          push();
          drawingContext.shadowBlur = 16;
          drawingContext.shadowColor = "rgb(255, 30, 120)";
    
          // Feixe externo magenta/vermelho
          fill(255, 40, 110);
          noStroke();
          rect(this.getPosX(), this.getPosY(), this.getLargura(), this.getAltura(), 4);
    
          // Núcleo branco incandescente
          fill(255, 230, 245);
          rect(this.getPosX() + 1.5, this.getPosY() + 2, this.getLargura() - 3, this.getAltura() - 4, 2);
          pop();
        } else {
          super.show();
        }
      }
  
    /**
     * Faz a bala se mover de forma autônoma em um sentido (+1 ou -1) e um eixo ("x" ou "y").
     */
    automover(direcao, eixo) {
        if (this.vx !== undefined && this.vy !== undefined) {
          this.setPosX(this.getPosX() + this.vx);
          this.setPosY(this.getPosY() + this.vy);
          return;
        }
    
        if (eixo === "y") {
          this.setPosY(this.getPosY() + this.#velocidade * direcao);
        } else if (eixo === "x") {
          this.setPosX(this.getPosX() + this.#velocidade * direcao);
        }
      }
    
      foraDaTela() {
        return (
          this.getPosY() < -40 ||
          this.getPosY() > height + 40 ||
          this.getPosX() < -40 ||
          this.getPosX() > width + 40
        );
      }
  
    /**
     * Verifica se a bala está fora da tela para ser removida da memória.
     */
    foraDaTela() {
      return this.getPosY() < -this.getAltura() || this.getPosY() > height;
    }
  
    setDano(d) {
      this.#dano = d;
    }
  
    getDano() {
      return this.#dano;
    }
  
    setTipo(t) {
      this.#tipo = t;
    }
  
    getTipoVisual() {
      return this.#tipo;
    }
  }