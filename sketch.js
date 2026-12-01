let fundo, hud, n1, n2, municao = [];
let imgNave1, imgNave2;
let powerUps = [];
let proximoPowerUpVida = 8000;
let proximoPowerUpTiro = 5000;

// Controle de cenas e modos
let estadoJogo = "MENU"; // "MENU", "JOGANDO", "GAMEOVER"
let modoAtual = "VERSUS";
let jogadorMorto = 0;
let telaInicial, telaGameOver, modoHistoria;

async function setup() {
  createCanvas(1200, 800);

  const dadosControles = await loadJSON('controles.json');
  imgNave1 = await loadImage('nave1.png');
  imgNave2 = await loadImage('nave2.png');

  Controles.carregar(dadosControles);

  fundo = new FundoEstrelado(500);
  telaInicial = new TelaInicial();
  telaGameOver = new TelaGameOver();
}

function iniciarPartida(modo) {
  modoAtual = modo;
  estadoJogo = "JOGANDO";

  // Inicia o Modo História (Co-op 2 Players)
  if (modo === "HISTORIA") {
    modoHistoria = new ModoHistoria(imgNave1, imgNave2);
    return;
  }

  // Configuração dos modos VERSUS e MORTE_SUBITA
  let vidaInicial = (modo === "MORTE_SUBITA") ? 30 : 100;
  n1 = new Nave(575, 650, 50, 50, 4, -1, vidaInicial, imgNave1);
  n2 = new Nave(575, 100, 50, 50, 4, 1, vidaInicial, imgNave2);
  hud = new HUD(n1, n2);

  municao = [];
  powerUps = [];
  proximoPowerUpVida = millis() + 8000;
  proximoPowerUpTiro = millis() + 5000;
  jogadorMorto = 0;
}

function draw() {
  background(0);
  if (!fundo) return;

  // CENA 1: MENU INICIAL
  if (estadoJogo === "MENU") {
    telaInicial.mostrar(fundo);
    return;
  }

  // CENA 3: GAME OVER
  if (estadoJogo === "GAMEOVER") {
    let ptsFinais = (modoAtual === "HISTORIA" && modoHistoria) ? modoHistoria.getPontos() : 0;
    telaGameOver.mostrar(jogadorMorto, fundo, ptsFinais);
    return;
  }

  // CENA 2A: MODO HISTÓRIA (CO-OP)
  if (modoAtual === "HISTORIA") {
    modoHistoria.atualizarEMostrar(fundo);
    if (modoHistoria.isDerrota()) {
      jogadorMorto = "HISTORIA";
      estadoJogo = "GAMEOVER";
    }
    return;
  }

  // CENA 2B: MODOS VERSUS E MORTE SÚBITA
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

  // Atualização e colisão dos projéteis
  for (let i = municao.length - 1; i >= 0; i--) {
    let bala = municao[i];

    bala.automover(bala.direcao, "y");
    bala.show();

    if (bala.foraDaTela()) {
      municao.splice(i, 1);
      continue;
    }

    // Colisão entre tiros adversários (bola de plasma aguenta 2 tiros normais)
    let balaAtualDestruida = false;
    for (let j = i - 1; j >= 0; j--) {
      let outraBala = municao[j];

      if (bala.dono !== outraBala.dono && Colisor.verificar(bala, outraBala)) {
        let forcaBalaAtual = (bala.getTipoVisual() === "bola") ? 2 : 1;
        let forcaOutraBala = (outraBala.getTipoVisual() === "bola") ? 2 : 1;

        let destruirAtual = bala.receberImpacto(forcaOutraBala);
        let destruirOutra = outraBala.receberImpacto(forcaBalaAtual);

        if (destruirAtual) {
          municao.splice(i, 1);
          balaAtualDestruida = true;
        }
        if (destruirOutra) {
          municao.splice(j, 1);
          i--;
        }
        break;
      }
    }
    if (balaAtualDestruida) continue;

    // Colisão dos tiros com as naves (ignora se o alvo estiver com o Dash ativo)
    if (bala.dono === n1 && !n2.getDash().isAtivo() && Colisor.verificar(bala, n2)) {
      n2.receberDano(bala.getDano());
      municao.splice(i, 1);
    } else if (bala.dono === n2 && !n1.getDash().isAtivo() && Colisor.verificar(bala, n1)) {
      n1.receberDano(bala.getDano());
      municao.splice(i, 1);
    }
  }

  // Spawn dos Power-ups (ativos no Versus padrão)
  if (modoAtual === "VERSUS") {
    if (millis() >= proximoPowerUpVida) {
      powerUps.push(new PowerUpVida(2.5, 25));
      proximoPowerUpVida = millis() + random(12000, 18000);
    }

    if (millis() >= proximoPowerUpTiro) {
      powerUps.push(new PowerUpTiro(2.8, 5000));
      proximoPowerUpTiro = millis() + random(15000, 22000);
    }
  }

  // Atualização e coleta dos Power-ups
  for (let i = powerUps.length - 1; i >= 0; i--) {
    let item = powerUps[i];
    item.atualizar();
    item.show();

    if (item.saiuDaTela()) {
      powerUps.splice(i, 1);
      continue;
    }

    let coletor = null;
    if (Colisor.verificar(item, n1)) coletor = n1;
    else if (Colisor.verificar(item, n2)) coletor = n2;

    if (coletor) {
      if (item instanceof PowerUpVida) {
        let novaVida = min(coletor.getEnergia() + item.getCura(), coletor.getEnergiaMax());
        coletor.setEnergia(novaVida);
      } else if (item instanceof PowerUpTiro) {
        coletor.ativarTiroEspecial(item.getDuracao());
      }
      powerUps.splice(i, 1);
    }
  }

  hud.mostrar();

  // Verifica fim de partida
  if (n1.getEnergia() <= 0) {
    jogadorMorto = 1;
    estadoJogo = "GAMEOVER";
  } else if (n2.getEnergia() <= 0) {
    jogadorMorto = 2;
    estadoJogo = "GAMEOVER";
  }
}

function mousePressed() {
  if (estadoJogo === "MENU") {
    let modo = telaInicial.verificarClique();
    if (modo) iniciarPartida(modo);
  }
}

function keyPressed() {
  if (estadoJogo === "MENU") {
    let modo = telaInicial.verificarTecla(key);
    if (modo) iniciarPartida(modo);
  } else if (estadoJogo === "GAMEOVER") {
    if (key === "r" || key === "R") {
      iniciarPartida(modoAtual);
    } else if (key === "m" || key === "M") {
      estadoJogo = "MENU";
    }
  }
}