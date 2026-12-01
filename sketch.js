let fundo, hud, n1, n2, municao = [];

async function setup() {
  createCanvas(1200, 800);

  const dadosControles = await loadJSON('controles.json');
  Controles.carregar(dadosControles);

  fundo = new FundoEstrelado(500);
  
  // n1 na parte inferior (y = 650) atirando para cima (-1)
  n1 = new Nave(575, 650, 50, 50, 3, -1, 100);
  // n2 na parte superior (y = 100) atirando para baixo (1)
  n2 = new Nave(575, 100, 50, 50, 3, 1, 100);
  
  hud = new HUD(n1, n2);
}

function draw() {
  background(0);
  if (!fundo || !n1 || !n2 || !hud) return;

  fundo.atualizarEMostrar();

  const cmd1 = Controles.lerJogador('jogador1');
  const cmd2 = Controles.lerJogador('jogador2');

  n1.show();
  n1.mover(cmd1);
  n2.show();
  n2.mover(cmd2);

  if (cmd1.tiro) {
    const novaBala = n1.atirar();
    if (novaBala) municao.push(novaBala);
  }

  if (cmd2.tiro) {
    const novaBala = n2.atirar();
    if (novaBala) municao.push(novaBala);
  }

  for (let i = municao.length - 1; i >= 0; i--) {
    let bala = municao[i];

    // Move e desenha a bala na direção definida pelo dono (-1 ou 1)
    bala.automover(bala.direcao, "y");
    bala.show();

    // 1. Verifica se saiu da tela
    if (bala.foraDaTela()) {
      municao.splice(i, 1);
      continue; // Passa para a próxima bala
    }

    // 2. Verifica colisão entre os jogadores
    if (bala.dono === n1 && Colisor.verificar(bala, n2)) {
      n2.setEnergia(n2.getEnergia() - 10);
      municao.splice(i, 1);
      console.log("Nave 1 acertou Nave 2!");
    } else if (bala.dono === n2 && Colisor.verificar(bala, n1)) {
      n1.setEnergia(n1.getEnergia() - 10);
      municao.splice(i, 1);
      console.log("Nave 2 acertou Nave 1!");
    }
  }

  hud.mostrar();
}