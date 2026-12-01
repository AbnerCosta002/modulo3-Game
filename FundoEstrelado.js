class FundoEstrelado {
    #estrelas = [];
    #cores = ['#FFFFFF', '#FFE9C4', '#D4FBFF', '#FFF4EA', '#B5D8FF'];
  
    constructor(quantidade) {
      for (let i = 0; i < quantidade; i++) {
        this.#estrelas.push({
          x: random(width),
          y: random(height),
          r: random(3, 5),
          cor: random(this.#cores)
        });
      }
    }
  
    atualizarEMostrar() {
      push();
      noStroke();
      for (let e of this.#estrelas) {
        fill(e.cor);
        ellipse(e.x, e.y, e.r);
  
        e.y += 2;
        if (e.y > height) {
          e.y = 0;
          e.x = random(width);
          e.cor = random(this.#cores);
        }
      }
      pop();
    }
  }