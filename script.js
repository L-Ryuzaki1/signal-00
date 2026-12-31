let state = {
  started: false,
  location: "kitchen",
  signal: 94,
  overload: 0,
  decaySpeed: 0.005,
  crashed: false,
  targetX: 0,
  targetY: 0,
  currX: 0,
  currY: 0,
  camMoveX: 0,
  camMoveY: 0,
  camScale: 1.05,
  time: 0,
  warmFlash: 0,
  currentNode: "kitchen_start",
  roadOffset: 0,
  roadSpeed: 0.035,
  fallProgress: 0,
  symptomLevel: 0,
  hoverShift: 0,
  coldShift: 0
};

function startGame() {
  if (typeof SoundEngine !== "undefined") {
    SoundEngine.init();
    SoundEngine.setSceneMode("kitchen");
  }
  const intro = document.getElementById("intro-screen");
  if (intro) intro.classList.add("hidden");

  const hint = document.getElementById("controls-hint");
  if (hint && ("ontouchstart" in window || navigator.maxTouchPoints > 0)) {
    hint.textContent = "Проведи пальцем по экрану, чтобы осмотреться";
  }

  state.started = true;
  state.warmFlash = 0.8;
}

const bgLayer = document.getElementById("bg-layer");
const viewport = document.getElementById("viewport");
const canvas = document.getElementById("scene-canvas");
const ctx = canvas.getContext("2d");

const signalText = document.getElementById("signal-text");
const signalBar = document.getElementById("signal-bar");
const subtitle = document.getElementById("subtitle");
const choicesContainer = document.getElementById("choices-container");
const dialogueBox = document.getElementById("dialogue-box");

function resize() {
  canvas.width = viewport.clientWidth || window.innerWidth;
  canvas.height = viewport.clientHeight || window.innerHeight;
}
window.addEventListener("resize", resize);
window.addEventListener("orientationchange", () => setTimeout(resize, 150));
resize();

const storyNodes = {
  kitchen_start: {
    loc: "kitchen",
    text: "На кухне тепло и тихо. Друг улыбается, пододвигая ближе к центру стола тарелку с печеньем: «Слушай, как хорошо, что мы наконец выдохнули. Все старые заморочки позади, впереди столько всего крутого».",
    choices: [
      {
        label: "1. Улыбнуться, взять печенье с тарелки и отпить горячий чай",
        action: () => {
          state.signal = Math.min(100, state.signal + 10);
          state.overload += 15;
          state.warmFlash = 1.0;
          goToNode("kitchen_fridge");
        }
      },
      {
        label: "2. Поддержать разговор: обсудить планы на лето и будущие проекты",
        action: () => {
          goToNode("kitchen_fridge");
        }
      }
    ]
  },

  kitchen_fridge: {
    loc: "kitchen",
    text: "В углу мерно гудит старый холодильник. Друг беззаботно кивает в его сторону: «Запасов набрали на неделю вперёд — там всё самое любимое, можно вообще из дома не выходить».",
    choices: [
      {
        label: "1. «Это точно, сейчас вообще ничего больше не нужно» — расслабиться в кресле",
        action: () => {
          state.signal = Math.min(100, state.signal + 8);
          state.overload += 15;
          state.warmFlash = 0.7;
          goToNode("kitchen_phone");
        }
      },
      {
        label: "2. Прислушаться к странному пустому эху внутри гудящего корпуса",
        action: () => {
          state.signal -= 10;
          goToNode("kitchen_phone");
        }
      }
    ]
  },

  kitchen_phone: {
    loc: "kitchen",
    text: "Справа на столе тихо играет знакомая мелодия и на секунду вспыхивает экран телефона. На заставке висит непрочитанное сообщение с датой из прошлого года. Друг накрывает экран ладонью: «Забей, спам какой-то. Не порть вечер, песня-то какая».",
    choices: [
      {
        label: "1. Резко убрать его руку и посмотреть на экран телефона",
        action: () => {
          state.signal -= 14;
          goToNode("kitchen_window");
        }
      },
      {
        label: "2. Послушаться, отложить телефон в сторону и подпеть знакомой мелодии",
        action: () => {
          state.signal = Math.min(100, state.signal + 8);
          state.overload += 20;
          state.warmFlash = 0.7;
          goToNode("kitchen_window");
        }
      }
    ]
  },

  kitchen_window: {
    loc: "kitchen",
    text: "За кухонным окном разливается ровный, мягкий свет — ни ветра, ни движения на улице, будто весь город замер за стеклом. Друг жмурится от тепла: «Погода идеальная. Даже птицы затихли, чтобы нам не мешать».",
    choices: [
      {
        label: "1. Приглядеться к стеклу: за ним нет ни домов, ни неба — только сплошное пятно света",
        action: () => {
          state.signal -= 12;
          goToNode("kitchen_fake");
        }
      },
      {
        label: "2. Насладиться тишиной и ощущением полного покоя",
        action: () => {
          state.signal = Math.min(100, state.signal + 6);
          state.overload += 15;
          state.warmFlash = 0.6;
          goToNode("kitchen_fake");
        }
      }
    ]
  },

  kitchen_fake: {
    loc: "kitchen",
    text: "Друг откидывается на спинку стула, обхватывает ладонями свою кружку и выдает слишком гладкую, чужую фразу: «Ну ничего, скоро встроимся в общий график, будем жить как все — по расписанию и правилам».",
    choices: [
      {
        label: "1. Включить фильтр на фальшь: «Ты никогда не говорил таких шаблонных вещей. Что за бред?»",
        action: () => {
          state.signal -= 16;
          goToNode("kitchen_physics");
        }
      },
      {
        label: "2. Проигнорировать нестыковку, допить чай и сохранить уют",
        action: () => {
          state.signal = Math.min(100, state.signal + 8);
          state.overload += 20;
          goToNode("kitchen_physics");
        }
      }
    ]
  },

  kitchen_physics: {
    loc: "kitchen",
    text: "На секунду его улыбка зависает. Ты опускаешь взгляд на свою кружку и включаешь наблюдателя: чай в ней не остывает уже полчаса, а тонкая струйка пара над краем замерла в воздухе без движения.",
    choices: [
      {
        label: "1. Зафиксировать нарушение физики процесса — система явно сбоит",
        action: () => {
          state.signal -= 14;
          goToNode("kitchen_chair");
        }
      },
      {
        label: "2. Специально отвести взгляд, чтобы не разрушать эту картинку",
        action: () => {
          state.signal = Math.min(95, state.signal + 6);
          state.overload += 15;
          goToNode("kitchen_chair");
        }
      }
    ]
  },

  kitchen_chair: {
    loc: "kitchen",
    text: "Ты чуть меняешь позу, и старый деревянный стул под тобой заметно шатается, скрипнув ножкой. Друг весело машет рукой: «Да какая разница, что он шатается, когда так хорошо сидится».",
    choices: [
      {
        label: "1. Усмехнуться и поудобнее облокотиться на край стола",
        action: () => {
          state.signal = Math.min(96, state.signal + 6);
          state.overload += 15;
          goToNode("kitchen_exit");
        }
      },
      {
        label: "2. Почувствовать, как на секунду поплыло равновесие и закружилась голова",
        action: () => {
          state.signal -= 10;
          goToNode("kitchen_exit");
        }
      }
    ]
  },

  kitchen_exit: {
    loc: "kitchen",
    text: "Друг резко встает из-за стола и кивает на ночное окно: «Слушай, хватит сидеть на месте. Погнали прокатимся по ночной набережной? Проспект пустой, выжмем максимум, проветримся».",
    choices: [
      {
        label: "1. «Погнали» — выйти в ночной город и сесть за руль",
        action: () => {
          enterCarScene();
          goToNode("car_start");
        }
      },
      {
        label: "2. Доесть последнее печенье, выдохнуть и пойти к машине",
        action: () => {
          state.signal = Math.min(100, state.signal + 10);
          state.overload += 20;
          state.warmFlash = 0.9;
          enterCarScene();
          goToNode("car_start");
        }
      }
    ]
  },
  car_start: {
    loc: "car",
    text: "Ночной проспект летит навстречу ровной неоновой лентой. Ни одной попутной машины, ни одного красного светофора. Впереди открывается въезд в длинный освещенный тоннель.",
    choices: [
      {
        label: "1. Вдавить газ и влететь в тоннель на высокой скорости",
        action: () => {
          state.roadSpeed = 0.055;
          state.decaySpeed = 0.008;
          goToNode("car_tunnel");
        }
      },
      {
        label: "2. Прибавить громкость музыки и въехать в тоннель",
        action: () => {
          state.roadSpeed = 0.045;
          state.decaySpeed = 0.008;
          goToNode("car_tunnel");
        }
      }
    ]
  },

  car_tunnel: {
    loc: "car",
    text: "Своды тоннеля мелькают над головой как стробоскоп. В радиопомехах между битами трека вдруг прорезается твой собственный голос — обрывок старого спора, который закончился много месяцев назад.",
    choices: [
      {
        label: "1. Выключить магнитолу резким движением",
        action: () => {
          if (typeof SoundEngine !== "undefined") {
            SoundEngine.stopAll();
            SoundEngine.setSceneMode("silence");
          }
          state.signal -= 10;
          goToNode("car_inertia");
        }
      },
      {
        label: "2. Сжать руль сильнее и вылететь из тоннеля на открытый проспект",
        action: () => {
          state.roadSpeed = 0.068;
          state.signal -= 8;
          goToNode("car_inertia");
        }
      }
    ]
  },

  car_inertia: {
    loc: "car",
    text: "Вы вылетаете из тоннеля. Ты резко перестраиваешься через две полосы, но ловишь сбой: полностью отсутствует инерция — тело вообще не качнуло в кресле, а в зеркале заднего вида вместо дороги только черная пустота.",
    choices: [
      {
        label: "1. Проверить зеркало еще раз и посмотреть на пассажирское сиденье",
        action: () => {
          state.signal -= 12;
          goToNode("car_sprint");
        }
      },
      {
        label: "2. Отключить анализ и держать предельную скорость",
        action: () => {
          state.signal -= 10;
          goToNode("car_sprint");
        }
      }
    ]
  },

  car_sprint: {
    loc: "car",
    text: "Впереди виднеется подъем на высокую смотровую вышку над городом. Друг улыбается: «Давай туда, на самый верх, встретим рассвет! Выжимай последний рывок».",
    choices: [
      {
        label: "1. Включить режим спринтера: выжать максимум на подъеме и затормозить у подножия вышки",
        action: () => {
          state.roadSpeed = 0.1;
          state.warmFlash = 0.8;
          enterRooftopScene();
          goToNode("rooftop_arrive");
        }
      },
      {
        label: "2. Плавно свернуть наверх и подняться на смотровую площадку",
        action: () => {
          enterRooftopScene();
          goToNode("rooftop_arrive");
        }
      }
    ]
  },

  rooftop_arrive: {
    loc: "rooftop",
    text: "Вы стоите на верхней площадке смотровой вышки. Весь город внизу как на ладони, небо на горизонте окрашивается в мягкий рассветный розовый. Друг опирается на перила: «Ну что, скажи же — стоило того? Никакого груза, только высота и тишина».",
    choices: [
      {
        label: "1. «Да, здесь наконец можно дышать свободно и ни под кого не подстраиваться»",
        action: () => {
          state.signal = Math.min(94, state.signal + 10);
          state.warmFlash = 0.7;
          goToNode("rooftop_talk_1");
        }
      },
      {
        label: "2. «Слишком тихо. Будто весь город вокруг просто поставили на паузу»",
        action: () => {
          state.signal -= 8;
          goToNode("rooftop_talk_1");
        }
      }
    ]
  },

  rooftop_talk_1: {
    loc: "rooftop",
    text: "Друг поворачивается к тебе, в его голосе звучит непривычная серьезность: «Ты ведь знаешь, что мы не можем оставаться здесь вечно? Всё рано или поздно заканчивается...»",
    choices: [
      {
        label: "1. «Не начинай. У нас всё только начинается, мы всё вернем»",
        action: () => {
          state.signal = Math.min(90, state.signal + 6);
          goToNode("rooftop_silence");
        }
      },
      {
        label: "2. «О чем ты говоришь? Что именно закончилось?»",
        action: () => {
          state.signal -= 12;
          goToNode("rooftop_silence");
        }
      }
    ]
  },

  rooftop_silence: {
    loc: "rooftop",
    text: "Друг открывает рот, чтобы ответить — и внезапно замолкает. Всякий звук пропадает: ни свиста ветра, ни гула далеких дорог. Он стоит абсолютно неподвижно, глядя сквозь тебя в пустоту.",
    choices: [
      {
        label: "1. Позвать его: «Эй, ты чего завис? Ответь!»",
        action: () => {
          state.signal -= 16;
          state.symptomLevel = 0.45;
          goToNode("rooftop_panic");
        }
      },
      {
        label: "2. Сделать шаг ближе и тронуть его за плечо",
        action: () => {
          state.signal -= 18;
          state.symptomLevel = 0.5;
          goToNode("rooftop_panic");
        }
      }
    ]
  },

  rooftop_panic: {
    loc: "rooftop",
    text: "Никакой реакции — силуэт напротив словно застыл из холодного серого стекла. В груди внезапно сбивается дыхание, начинается тяжелая одышка, сердце колотится где-то в горле на бешеной частоте, а по краям зрения стремительно сгущается темнота.",
    choices: [
      {
        label: "1. Крикнуть громче, пытаясь дозваться и схватить воздух ртом!",
        action: () => {
          state.signal -= 22;
          state.symptomLevel = 0.85;
          state.decaySpeed = 0.035;
          goToNode("rooftop_edge");
        }
      },
      {
        label: "2. Схватиться за грудь и опереться на перила, чтобы не упасть!",
        action: () => {
          state.signal -= 24;
          state.symptomLevel = 0.9;
          state.decaySpeed = 0.035;
          goToNode("rooftop_edge");
        }
      }
    ]
  },

  rooftop_edge: {
    loc: "rooftop",
    text: "Голос срывается в хрип. Друг рассыпается на серую пыль, металлические перила исчезают под ладонями, в глазах темнеет окончательно — и пол вышки уходит из-под ног...",
    choices: [
      {
        label: "1. Попытаться ухватиться за край!",
        action: () => { state.signal = 0; }
      },
      {
        label: "2. Зажмуриться в темноте!",
        action: () => { state.signal = 0; }
      }
    ]
  }
};

function goToNode(nodeKey) {
  const node = storyNodes[nodeKey];
  if (!node) return;

  if (state.started && typeof SoundEngine !== "undefined") {
    SoundEngine.playClick();
    if (nodeKey === "rooftop_silence") SoundEngine.setSceneMode("silence");
    if (nodeKey === "rooftop_panic" || nodeKey === "rooftop_edge") SoundEngine.setSceneMode("panic");
  }

  state.currentNode = nodeKey;
  state.hoverShift = 0;
  subtitle.textContent = node.text;
  choicesContainer.innerHTML = "";

  node.choices.forEach((ch, idx) => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.textContent = ch.label;

    const actionStr = ch.action.toString();
    const isCold =
      actionStr.includes("state.signal -=") ||
      actionStr.includes("state.signal = 0") ||
      actionStr.includes("silence") ||
      (nodeKey === "car_start" && idx === 0) ||
      (nodeKey === "car_sprint" && idx === 1);

    const isWarm = !isCold;

    btn.onclick = () => {
      state.hoverShift = 0;
      if (isWarm) {
        state.warmFlash = Math.max(state.warmFlash, 0.85);
        state.coldShift = Math.max(0, state.coldShift - 0.35);
      } else {
        state.coldShift = Math.min(1, state.coldShift + 0.45);
        state.warmFlash = 0;
      }
      ch.action();
    };

    btn.onmouseenter = () => {
      state.hoverShift = isCold ? 0.55 : -0.55;
    };
    btn.onmouseleave = () => {
      state.hoverShift = 0;
    };
    btn.ontouchstart = () => {
      state.hoverShift = isCold ? 0.55 : -0.55;
    };
    btn.ontouchend = () => {
      state.hoverShift = 0;
    };

    choicesContainer.appendChild(btn);
  });
}

function enterCarScene() {
  if (typeof SoundEngine !== "undefined") SoundEngine.setSceneMode("car");
  state.location = "car";
  state.decaySpeed = 0.008;
  bgLayer.style.backgroundImage = "radial-gradient(circle at 50% 45%, #2e1065 0%, #0f0722 50%, #030208 100%)";
}

function enterRooftopScene() {
  if (typeof SoundEngine !== "undefined") SoundEngine.setSceneMode("rooftop");
  state.location = "rooftop";
  state.decaySpeed = 0.006;
  bgLayer.style.backgroundImage = "linear-gradient(180deg, #0f172a 0%, #311042 48%, #7c2d12 78%, #090a0f 100%)";
}

goToNode("kitchen_start");

document.addEventListener("mousemove", (e) => {
  state.targetX = (e.clientX / window.innerWidth) * 2 - 1;
  state.targetY = (e.clientY / window.innerHeight) * 2 - 1;
});

document.addEventListener("touchmove", (e) => {
  if (e.touches.length > 0) {
    state.targetX = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
    state.targetY = (e.touches[0].clientY / window.innerHeight) * 2 - 1;
  }
}, { passive: true });

function triggerCrash() {
  if (typeof SoundEngine !== "undefined") SoundEngine.setSceneMode("floor");
  state.crashed = true;
  state.location = "floor";
  const flash = document.getElementById("flash");
  flash.style.opacity = "1";

  setTimeout(() => {
    bgLayer.style.backgroundImage = "";
    bgLayer.className = "bg-reality";
    document.getElementById("hud").style.display = "none";

    dialogueBox.style.display = "flex";
    dialogueBox.style.borderColor = "rgba(239, 68, 68, 0.5)";
    dialogueBox.style.background = "rgba(5, 6, 8, 0.88)";
    subtitle.style.color = "#cbd5e1";
    subtitle.textContent = "ВСПЫШКА. Никакой вышки, рассвета и машины. Ты упал не с высоты — ты свалился со стула на ледяной пол собственной пустой кухни. Потолок над головой закручивается в тугую спираль, к горлу подкатывает тяжелая тошнота, тело бьет мелкий озноб, а сердце колотится в ребра. В паре сантиметров от лица — опрокинутая кружка, лужа чая и пустая упаковка от таблеток. Рядом никого нет и не было уже очень давно.";

    choicesContainer.innerHTML = "";
    const restartBtn = document.createElement("button");
    restartBtn.className = "choice-btn";
    restartBtn.style.borderColor = "#ef4444";
    restartBtn.style.color = "#ef4444";
    restartBtn.style.textAlign = "center";
    restartBtn.textContent = "↻ Закрыть глаза и снова вернуться в иллюзию";
    restartBtn.onclick = () => location.reload();
    choicesContainer.appendChild(restartBtn);

    flash.style.transition = "opacity 1.5s ease-out";
    flash.style.opacity = "0";
  }, 280);
}


function drawKitchenScene(w, h, sigRatio, offsetX, offsetY) {
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2 + offsetX * 1.3;
  const cy = h * 0.45 + offsetY * 1.3;
  const breathe = Math.sin(state.time * 2.2) * 4;
  const headTilt = Math.sin(state.time * 1.1) * 0.04;
  const isGlitchNode = state.currentNode === "kitchen_physics";
  const isPhoneNode = state.currentNode === "kitchen_phone";
  const isWindowNode = state.currentNode === "kitchen_window";
  const isFridgeNode = state.currentNode === "kitchen_fridge";
  const jitter = isGlitchNode ? (Math.random() - 0.5) * 5 : 0;

  ctx.save();
  ctx.save();
  const uiScale = Math.min(1, h / 720);
  ctx.translate(w / 2, h * 0.45);
  ctx.scale(uiScale, uiScale);
  ctx.translate(-w / 2, -h * 0.45);
  ctx.globalAlpha = Math.max(0.25, sigRatio);

  ctx.globalAlpha = Math.max(0.25, sigRatio);

  const winX = cx - 340 + offsetX * 0.45;
  const winY = cy - 170 + offsetY * 0.45;
  const winW = 140;
  const winH = 190;
  const winGlow = ctx.createRadialGradient(winX + winW / 2, winY + winH / 2, 10, winX + winW / 2, winY + winH / 2, isWindowNode ? 220 : 140);
  winGlow.addColorStop(0, isWindowNode ? "rgba(254, 243, 199, 0.45)" : "rgba(251, 191, 36, 0.22)");
  winGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = winGlow;
  ctx.fillRect(winX - 80, winY - 80, winW + 160, winH + 160);

  ctx.fillStyle = isWindowNode ? "rgba(254, 249, 195, 0.28)" : "rgba(253, 230, 138, 0.14)";
  ctx.strokeStyle = isWindowNode ? "#fef08a" : "rgba(245, 158, 11, 0.45)";
  ctx.lineWidth = isWindowNode ? 2.5 : 1.5;
  ctx.fillRect(winX, winY, winW, winH);
  ctx.strokeRect(winX, winY, winW, winH);

  ctx.beginPath();
  ctx.moveTo(winX + winW * 0.62, winY);
  ctx.lineTo(winX + winW * 0.62, winY + winH);
  ctx.moveTo(winX + winW * 0.62, winY + winH * 0.42);
  ctx.lineTo(winX + winW, winY + winH * 0.42);
  ctx.stroke();

  const fridgeHum = isFridgeNode ? Math.sin(state.time * 45) * 1.5 : Math.sin(state.time * 30) * 0.4;
  const frX = cx + 230 + offsetX * 0.55 + fridgeHum;
  const frY = cy - 155 + offsetY * 0.55;
  const frW = 115;
  const frH = 260;

  ctx.fillStyle = isFridgeNode ? "rgba(30, 41, 59, 0.65)" : "rgba(28, 19, 13, 0.75)";
  ctx.strokeStyle = isFridgeNode ? "#94a3b8" : "rgba(217, 119, 6, 0.4)";
  ctx.lineWidth = isFridgeNode ? 2.2 : 1.5;
  ctx.fillRect(frX, frY, frW, frH);
  ctx.strokeRect(frX, frY, frW, frH);

  ctx.beginPath();
  ctx.moveTo(frX, frY + 85);
  ctx.lineTo(frX + frW, frY + 85);
  ctx.moveTo(frX + 14, frY + 45);
  ctx.lineTo(frX + 14, frY + 72);
  ctx.moveTo(frX + 14, frY + 100);
  ctx.lineTo(frX + 14, frY + 145);
  ctx.stroke();

  const aura = ctx.createRadialGradient(cx, cy - 60, 20, cx, cy - 30, 290);
  aura.addColorStop(0, `rgba(251, 191, 36, ${0.32 * sigRatio})`);
  aura.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#1c130d";
  ctx.strokeStyle = isGlitchNode ? "#94a3b8" : "#f59e0b";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(cx - 145 + jitter, cy + 160);
  ctx.quadraticCurveTo(cx - 140, cy - 10 + breathe, cx - 55, cy - 25 + breathe);
  ctx.lineTo(cx + 55, cy - 25 + breathe);
  ctx.quadraticCurveTo(cx + 140, cy - 10 + breathe, cx + 145 - jitter, cy + 160);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#291a12";
  ctx.fillRect(cx - 22, cy - 65 + breathe, 44, 48);

  ctx.save();
  ctx.translate(cx - jitter, cy - 125 + breathe);
  ctx.rotate(headTilt);

  ctx.beginPath();
  ctx.ellipse(0, 0, 54, 68, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#2e1d14";
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -10, 56, Math.PI * 1.05, Math.PI * 1.95);
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = `rgba(254, 243, 199, ${sigRatio})`;
  ctx.beginPath();
  ctx.arc(-20, -6, 3.5, 0, Math.PI * 2);
  ctx.arc(20, -6, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tableY = h * 0.62 + offsetY * 1.8;
  ctx.fillStyle = "#170d07";
  ctx.fillRect(0, tableY, w, h - tableY);

  ctx.strokeStyle = isGlitchNode ? "#64748b" : "#92400e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, tableY);
  ctx.lineTo(w, tableY);
  ctx.stroke();

  const fMugX = cx + 85 + offsetX * 0.3;
  const fMugY = tableY - 14;
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
  ctx.lineWidth = 1.5;
  ctx.fillRect(fMugX, fMugY, 28, 36);
  ctx.strokeRect(fMugX, fMugY, 28, 36);
  ctx.beginPath();
  ctx.arc(fMugX + 28, fMugY + 18, 8, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();

  const plateX = cx + offsetX * 0.55;
  const plateY = tableY + 24;
  ctx.fillStyle = "rgba(226, 232, 240, 0.25)";
  ctx.strokeStyle = "rgba(254, 243, 199, 0.65)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(plateX, plateY, 74, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  [
    { dx: -26, dy: -3 },
    { dx: 22, dy: -2 },
    { dx: -3, dy: -7 },
    { dx: 11, dy: 4 },
    { dx: -15, dy: 5 }
  ].forEach(c => {
    ctx.fillStyle = "#b45309";
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(plateX + c.dx, plateY + c.dy, 17, 7.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  const pMugX = cx - 135 + offsetX * 0.9;
  const pMugY = tableY + 26;
  ctx.fillStyle = isGlitchNode ? "rgba(148, 163, 184, 0.25)" : "rgba(255, 255, 255, 0.16)";
  ctx.strokeStyle = isGlitchNode ? "#e2e8f0" : "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = isGlitchNode ? 2.4 : 1.8;
  ctx.fillRect(pMugX, pMugY, 42, 52);
  ctx.strokeRect(pMugX, pMugY, 42, 52);

  ctx.beginPath();
  ctx.arc(pMugX, pMugY + 26, 12, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();

  ctx.strokeStyle = isGlitchNode ? "rgba(226, 232, 240, 0.8)" : "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = isGlitchNode ? 2.2 : 1.5;
  ctx.beginPath();
  ctx.moveTo(pMugX + 14, pMugY - 6);
  ctx.bezierCurveTo(pMugX + 7, pMugY - 26, pMugX + 24, pMugY - 44, pMugX + 15, pMugY - 66);
  ctx.moveTo(pMugX + 28, pMugY - 8);
  ctx.bezierCurveTo(pMugX + 34, pMugY - 24, pMugX + 20, pMugY - 40, pMugX + 29, pMugY - 58);
  ctx.stroke();

  const phoneX = cx + 115 + offsetX * 0.9;
  const phoneY = tableY + 34;
  ctx.save();
  ctx.translate(phoneX, phoneY);
  ctx.rotate(-0.25);
  ctx.fillStyle = isPhoneNode ? "#38bdf8" : "#0f172a";
  ctx.strokeStyle = isPhoneNode ? "#e0f2fe" : "#475569";
  ctx.lineWidth = 1.5;
  ctx.fillRect(-18, -10, 36, 20);
  ctx.strokeRect(-18, -10, 36, 20);

  if (isPhoneNode) {
    const phoneGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 55);
    phoneGlow.addColorStop(0, "rgba(56, 189, 248, 0.55)");
    phoneGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = phoneGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

function drawCarScene(w, h, sigRatio, offsetX, offsetY) {
  ctx.clearRect(0, 0, w, h);

  const horizonY = h * 0.44 + offsetY * 1.2;
  const vanishX = w * 0.5 + offsetX * 1.5;

  ctx.fillStyle = "#090514";
  ctx.beginPath();
  ctx.moveTo(vanishX - 30, horizonY);
  ctx.lineTo(vanishX + 30, horizonY);
  ctx.lineTo(w * 1.2, h);
  ctx.lineTo(-w * 0.2, h);
  ctx.closePath();
  ctx.fill();

  state.roadOffset = (state.roadOffset + state.roadSpeed) % 1;
  const neonColor = sigRatio > 0.45 ? "#e879f9" : "#64748b";
  const inTunnel = state.currentNode === "car_tunnel";

  for (let i = 1; i <= 10; i++) {
    let t = ((i + state.roadOffset) / 10);
    let p = Math.pow(t, 2.4);
    let y = horizonY + p * (h - horizonY);
    let spread = 30 + p * (w * 0.65);
    let topY = y - (20 + p * 160);

    ctx.strokeStyle = neonColor;
    ctx.lineWidth = 2 + p * 4;
    ctx.globalAlpha = Math.min(1, p * 1.5) * Math.max(0.25, sigRatio);

    ctx.beginPath();
    ctx.moveTo(vanishX - spread, y);
    ctx.lineTo(vanishX - spread, topY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(vanishX + spread, y);
    ctx.lineTo(vanishX + spread, topY);
    ctx.stroke();

    if (inTunnel) {
      ctx.beginPath();
      ctx.moveTo(vanishX - spread, topY);
      ctx.quadraticCurveTo(vanishX, topY - 40 * p, vanishX + spread, topY);
      ctx.stroke();
    }

    ctx.fillStyle = neonColor;
    ctx.fillRect(vanishX - 2 * p, y, 4 * p, 14 * p);
  }
  ctx.globalAlpha = 1;

  const mirrorX = w * 0.5 + offsetX * 2.0;
  const mirrorY = h * 0.14 + offsetY * 2.0;
  ctx.fillStyle = "#020204";
  ctx.strokeStyle = neonColor;
  ctx.lineWidth = 2;
  ctx.fillRect(mirrorX - 85, mirrorY - 22, 170, 44);
  ctx.strokeRect(mirrorX - 85, mirrorY - 22, 170, 44);

  const px = w * 0.72 + offsetX * 1.8;
  const py = h * 0.56 + offsetY * 1.8;
  ctx.save();
  ctx.globalAlpha = Math.max(0.35, sigRatio);
  ctx.fillStyle = "#130924";
  ctx.strokeStyle = neonColor;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.ellipse(px, py + 70, 95, 110, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(px, py - 65, 44, 54, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const dashY = h * 0.76 + offsetY * 2.2;
  ctx.fillStyle = "#07060d";
  ctx.fillRect(0, dashY, w, h - dashY);
  ctx.strokeStyle = "#a855f7";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, dashY);
  ctx.lineTo(w, dashY);
  ctx.stroke();

  const wheelX = w * 0.28 + offsetX * 2.4;
  const wheelY = dashY + 35;
  ctx.strokeStyle = "#1e1b2e";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(wheelX, wheelY, 110, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
}
function drawRooftopScene(w, h, sigRatio, offsetX, offsetY) {
  ctx.clearRect(0, 0, w, h);
  const isSilent = ["rooftop_silence", "rooftop_panic", "rooftop_edge"].includes(state.currentNode);
  const isEdgeNode = state.currentNode === "rooftop_edge";
  const horizonY = h * 0.54 + offsetY * 1.1;

  if (!isEdgeNode) {
    ctx.save();
    for (let i = 0; i < 95; i++) {
      const lx = ((i * 137) % w) + offsetX * 0.6;
      const ly = horizonY + 12 + ((i * 73) % (h * 0.25)) + offsetY * 0.8;
      const flicker = isSilent ? 0.18 : (0.4 + Math.sin(state.time * 3 + i) * 0.3);
      ctx.fillStyle = isSilent
        ? `rgba(148, 163, 184, ${flicker})`
        : (i % 3 === 0 ? `rgba(251, 191, 36, ${flicker})` : `rgba(244, 114, 182, ${flicker * 0.8})`);
      ctx.fillRect(lx, ly, 4, 2);
    }
    ctx.restore();
  } else {
    state.fallProgress = Math.min(1, state.fallProgress + 0.015);
    const darkVoid = ctx.createRadialGradient(
      w / 2, h / 2, w * Math.max(0.01, 0.25 - state.fallProgress * 0.24),
      w / 2, h / 2, w * Math.max(0.05, 0.55 - state.fallProgress * 0.45)
    );
    darkVoid.addColorStop(0, `rgba(0, 0, 0, ${0.75 + state.fallProgress * 0.25})`);
    darkVoid.addColorStop(1, "rgba(0, 0, 0, 1)");
    ctx.fillStyle = darkVoid;
    ctx.fillRect(0, 0, w, h);
  }

  if (!isEdgeNode) {
    const fx = w * 0.62 + offsetX * 1.4;
    const fy = h * 0.44 + offsetY * 1.4;
    const breathe = isSilent ? 0 : Math.sin(state.time * 2) * 3;
    const jitter = state.currentNode === "rooftop_panic" ? (Math.random() - 0.5) * 8 : 0;

    ctx.save();
    ctx.globalAlpha = state.currentNode === "rooftop_panic" ? 0.55 : 0.95;
    ctx.fillStyle = isSilent ? "#090b10" : "#0f0c18";
    ctx.strokeStyle = isSilent ? "#64748b" : "#f472b6";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.ellipse(fx + jitter, fy + 85 + breathe, 48, 95, 0.05, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(fx - 4 - jitter, fy - 35 + breathe, 34, 42, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  const railY = h * 0.62 + offsetY * 1.9;
  ctx.save();
  ctx.globalAlpha = isEdgeNode ? Math.max(0.05, 1 - state.fallProgress * 1.5) : 0.9;
  ctx.strokeStyle = isSilent ? "#475569" : "#fda4af";
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(0, railY);
  ctx.lineTo(w, railY);
  ctx.stroke();

  ctx.lineWidth = 2;
  for (let rx = -100; rx < w + 100; rx += 140) {
    const sx = rx + offsetX * 1.9;
    ctx.beginPath();
    ctx.moveTo(sx, railY);
    ctx.lineTo(sx, h);
    ctx.stroke();
  }
  ctx.restore();

  if (state.symptomLevel > 0 && !isEdgeNode) {
    const fastHeart = Math.pow(Math.sin(state.time * 7.5), 2);
    const innerR = w * Math.max(0.12, 0.45 - state.symptomLevel * 0.25 - fastHeart * 0.08);
    const outerR = w * 0.72;
    const blackout = ctx.createRadialGradient(w / 2, h / 2, innerR, w / 2, h / 2, outerR);
    blackout.addColorStop(0, "rgba(0, 0, 0, 0)");
    blackout.addColorStop(1, `rgba(0, 0, 0, ${Math.min(0.96, state.symptomLevel * 0.75 + fastHeart * 0.25)})`);
    ctx.fillStyle = blackout;
    ctx.fillRect(0, 0, w, h);
  }
}

function drawRealityFloor(w, h) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.time * 0.85);
  ctx.translate(-cx, -cy);

  ctx.strokeStyle = "rgba(100, 116, 139, 0.22)";
  ctx.lineWidth = 1.5;
  const step = 90;
  for (let x = -w; x < w * 2; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, -h);
    ctx.lineTo(x, h * 2);
    ctx.stroke();
  }
  for (let y = -h; y < h * 2; y += step) {
    ctx.beginPath();
    ctx.moveTo(-w, y);
    ctx.lineTo(w * 2, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx - 260, cy - 220);
  ctx.lineTo(cx - 190, cy - 40);
  ctx.moveTo(cx + 260, cy - 220);
  ctx.lineTo(cx + 190, cy - 40);
  ctx.stroke();

  ctx.fillStyle = "rgba(148, 163, 184, 0.18)";
  ctx.beginPath();
  ctx.ellipse(cx - 110, cy + 40, 130, 60, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx - 160, cy + 10);
  ctx.rotate(1.2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
  ctx.strokeStyle = "rgba(203, 213, 225, 0.65)";
  ctx.lineWidth = 2;
  ctx.fillRect(-22, -38, 44, 70);
  ctx.strokeRect(-22, -38, 44, 70);
  ctx.restore();

  ctx.save();
  ctx.translate(cx + 130, cy + 45);
  ctx.rotate(-0.35);
  ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 2;
  ctx.fillRect(-50, -20, 100, 40);
  ctx.strokeRect(-50, -20, 100, 40);
  ctx.fillStyle = "#0f172a";
  for (let i = -32; i <= 32; i += 21) {
    ctx.beginPath();
    ctx.arc(i, -6, 5, 0, Math.PI * 2);
    ctx.arc(i, 7, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();

  const pulse = Math.pow(Math.sin(state.time * 4.5), 2);
  const tunnel = ctx.createRadialGradient(cx, cy, w * (0.28 - pulse * 0.12), cx, cy, w * 0.65);
  tunnel.addColorStop(0, "rgba(0, 0, 0, 0)");
  tunnel.addColorStop(1, `rgba(0, 0, 0, ${0.65 + pulse * 0.3})`);
  ctx.fillStyle = tunnel;
  ctx.fillRect(0, 0, w, h);
}
function animate() {
  requestAnimationFrame(animate);
  state.time += 0.016;

  state.currX += (state.targetX - state.currX) * 0.08;
  state.currY += (state.targetY - state.currY) * 0.08;

  if (!state.crashed) {
    if (state.started && state.signal > 0) {
      state.signal -= state.decaySpeed;
    }

    if (state.location !== "rooftop" && state.signal < 45) {
      state.signal = 45;
    }
    if (state.location === "rooftop" && state.currentNode !== "rooftop_edge" && state.signal < 28) {
      state.signal = 28;
    }
    if (state.currentNode === "rooftop_edge" && state.signal > 0 && state.signal < 5) {
      state.signal = 5;
    }

    if (state.warmFlash > 0) state.warmFlash = Math.max(0, state.warmFlash - 0.014);
    if (state.coldShift > 0) state.coldShift = Math.max(0, state.coldShift - 0.008);

    state.currHover = (state.currHover || 0) + (state.hoverShift - (state.currHover || 0)) * 0.14;

    const sig = Math.max(0, Math.floor(state.signal));
    const ratio = sig / 100;

    signalText.textContent = `ЧИСТОТА СИГНАЛА: ${sig}%`;
    signalBar.style.width = `${sig}%`;

    const isCar = state.location === "car";
    const isRooftop = state.location === "rooftop";
    const activeColor = sig < 40 ? "#94a3b8" : (isCar ? "#e879f9" : (isRooftop ? "#fda4af" : "#fbbf24"));
    signalText.style.color = activeColor;
    signalBar.style.backgroundColor = activeColor;

    const dyspneaY = state.symptomLevel > 0 ? Math.sin(state.time * 8.5) * (16 * state.symptomLevel) : 0;
    const heartZoom = state.symptomLevel > 0 ? Math.pow(Math.sin(state.time * 7.5), 2) * (0.06 * state.symptomLevel) : 0;

    let desiredMoveX, desiredMoveY, desiredScale, desiredTilt;
    if (state.currentNode === "kitchen_fridge") {
      desiredMoveX = -115;
      desiredMoveY = 30;
      desiredScale = 1.15;
      desiredTilt = 1.4;
    } else if (state.currentNode === "kitchen_window") {
      desiredMoveX = 125;
      desiredMoveY = 45;
      desiredScale = 1.16;
      desiredTilt = -1.6;
    } else if (state.currentNode === "kitchen_chair") {
      desiredMoveX = -state.currX * 25 + Math.sin(state.time * 3.5) * 14;
      desiredMoveY = -35 + Math.cos(state.time * 2.8) * 8;
      desiredScale = 1.1;
      desiredTilt = Math.sin(state.time * 3.5) * 2.2;
    } else if (state.currentNode === "kitchen_physics") {
      desiredMoveX = 80;
      desiredMoveY = -55;
      desiredScale = 1.22;
      desiredTilt = -2.0;
    } else if (state.currentNode === "kitchen_phone") {
      desiredMoveX = -75;
      desiredMoveY = -50;
      desiredScale = 1.18;
      desiredTilt = 1.8;
    } else if (state.currentNode === "rooftop_edge") {
      desiredMoveX = 0;
      desiredMoveY = -120 + dyspneaY;
      desiredScale = 1.3 + state.fallProgress * 0.25 + heartZoom;
      desiredTilt = Math.sin(state.time * 8) * 2.5;
    } else {
      desiredMoveX = -state.currX * 30;
      desiredMoveY = -state.currY * 20 + Math.sin(state.time * (isCar ? 4 : 1.5)) * (isCar ? 3 : 5) + dyspneaY;
      desiredScale = 1.05 + state.warmFlash * 0.08 + heartZoom;
      desiredTilt = state.currX * 1.2;
    }

    state.camMoveX += (desiredMoveX - state.camMoveX) * 0.06;
    state.camMoveY += (desiredMoveY - state.camMoveY) * 0.08;
    state.camScale += (desiredScale - state.camScale) * 0.08;

    viewport.style.transform = `translate3d(${state.camMoveX}px, ${state.camMoveY}px, 0) scale(${state.camScale}) rotate(${desiredTilt}deg)`;

    const hoverWarm = Math.max(0, -state.currHover);
    const hoverCold = Math.max(0, state.currHover);

    const saturate = Math.max(0.08, (0.35 + ratio * 0.75 + (state.warmFlash + hoverWarm) * 0.65) - (state.symptomLevel + state.coldShift + hoverCold) * 0.55);
    const brightness = state.currentNode === "rooftop_edge"
      ? 0
      : Math.max(0.22, (0.72 + ratio * 0.3 + (state.warmFlash + hoverWarm) * 0.45) - (state.symptomLevel + state.coldShift + hoverCold) * 0.45);
    const blur = state.currentNode === "rooftop_edge"
      ? 0
      : (state.symptomLevel * 1.8 + state.warmFlash * 2.2);
    bgLayer.style.filter = `saturate(${saturate}) brightness(${brightness}) blur(${blur}px)`;

    if (state.location === "kitchen") {
      drawKitchenScene(canvas.width, canvas.height, ratio, state.camMoveX, state.camMoveY);
    } else if (state.location === "car") {
      drawCarScene(canvas.width, canvas.height, ratio, state.camMoveX, state.camMoveY);
    } else if (state.location === "rooftop") {
      drawRooftopScene(canvas.width, canvas.height, ratio, state.camMoveX, state.camMoveY);
    }

    if (state.currentNode === "rooftop_edge") {
      ctx.fillStyle = "rgba(0, 0, 0, 0.96)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      const sigDrop = Math.max(0, (100 - sig) / 100);
      const totalCold = Math.min(1.2, sigDrop + state.coldShift * 0.6 + hoverCold * 0.85 - (state.warmFlash * 0.55 + hoverWarm * 0.75));
      const darkness = Math.min(1, Math.max(0, totalCold));

      const innerR = Math.max(canvas.width * 0.05, canvas.width * (0.64 - darkness * 0.54));
      const outerR = canvas.width * 0.74;
      const edgeAlpha = Math.min(0.98, Math.max(0.0, 0.12 + darkness * 0.88));

      const sigVignette = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, innerR,
        canvas.width / 2, canvas.height / 2, outerR
      );
      sigVignette.addColorStop(0, "rgba(0, 0, 0, 0)");
      sigVignette.addColorStop(0.65, `rgba(6, 12, 24, ${edgeAlpha * 0.72})`);
      sigVignette.addColorStop(1, `rgba(2, 6, 14, ${edgeAlpha})`);
      ctx.fillStyle = sigVignette;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Холодный оттенок по экрану при падении сигнала / наведении на холодный выбор
      const coldTint = Math.min(0.35, Math.max(0, (state.coldShift * 0.25 + hoverCold * 0.28 + sigDrop * 0.15) - (state.warmFlash + hoverWarm) * 0.3));
      if (coldTint > 0.01) {
        ctx.fillStyle = `rgba(30, 58, 138, ${coldTint})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Яркое тёплое свечение при повышении сигнала / наведении на тёплый выбор
      const warmTint = Math.min(0.42, Math.max(0, state.warmFlash * 0.32 + hoverWarm * 0.35));
      if (warmTint > 0.01) {
        const warmGlow = ctx.createRadialGradient(
          canvas.width / 2, canvas.height / 2, canvas.width * 0.08,
          canvas.width / 2, canvas.height / 2, canvas.width * 0.75
        );
        warmGlow.addColorStop(0, `rgba(254, 240, 138, ${warmTint * 0.7})`);
        warmGlow.addColorStop(1, `rgba(245, 158, 11, ${warmTint})`);
        ctx.fillStyle = warmGlow;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }

    if (state.signal <= 0) triggerCrash();
  } else {
    const shiverX = (Math.random() - 0.5) * 6;
    const shiverY = (Math.random() - 0.5) * 6;
    const wobbleX = Math.cos(state.time * 1.5) * 40 + shiverX;
    const wobbleY = Math.sin(state.time * 1.8) * 40 + shiverY;
    const pulseScale = 1.18 + Math.sin(state.time * 4.5) * 0.09;
    const nauseaBlur = 0.8 + Math.abs(Math.sin(state.time * 2.4)) * 2.2;

    viewport.style.transform = `translate3d(${wobbleX}px, ${wobbleY}px, 0) scale(${pulseScale})`;
    viewport.style.filter = `saturate(0.1) contrast(1.3) brightness(0.8) blur(${nauseaBlur}px)`;

    drawRealityFloor(canvas.width, canvas.height);
  }
}

animate();
function applyMobileScale() {
  const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  const isSmallScreen = window.innerWidth <= 1024 || window.innerHeight <= 560;

  if (!isTouch && !isSmallScreen) return;

  const box = document.getElementById("dialogue-box");
  const hud = document.getElementById("hud");
  const hint = document.getElementById("controls-hint");
  const sub = document.getElementById("subtitle");
  const choices = document.getElementById("choices-container");
  const intro = document.querySelector(".intro-content");

  if (hint) hint.style.display = "none";

  if (hud) {
    hud.style.top = "8px";
    hud.style.left = "12px";
    hud.style.transform = "scale(0.75)";
    hud.style.transformOrigin = "top left";
  }

  if (box) {
    box.style.bottom = "8px";
    box.style.left = "50%";
    box.style.right = "auto";
    box.style.transform = "translateX(-50%)";
    box.style.width = "68vw";
    box.style.maxWidth = "520px";
    box.style.maxHeight = "35vh";
    box.style.padding = "7px 12px";
    box.style.overflowY = "auto";
  }

  if (sub) {
    sub.style.fontSize = "11px";
    sub.style.lineHeight = "1.28";
    sub.style.marginBottom = "6px";
  }

  if (choices) {
    choices.style.display = "flex";
    choices.style.flexDirection = "row";
    choices.style.gap = "6px";
  }

  if (intro) {
    intro.style.transform = "scale(0.72)";
  }
}

const origGoToNode = goToNode;
goToNode = function(nodeKey) {
  origGoToNode(nodeKey);
  const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  const isSmallScreen = window.innerWidth <= 1024 || window.innerHeight <= 560;
  if (isTouch || isSmallScreen) {
    document.querySelectorAll(".choice-btn").forEach(btn => {
      btn.style.flex = "1";
      btn.style.padding = "5px 8px";
      btn.style.fontSize = "10px";
      btn.style.lineHeight = "1.22";
    });
  }
};

window.addEventListener("resize", applyMobileScale);
applyMobileScale();
