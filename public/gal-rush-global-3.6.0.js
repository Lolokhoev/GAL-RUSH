(() => {
'use strict';
if (window.GALRUSH_GLOBAL_360) return;

const LOCALE_KEY = 'galrush_locale_v1';
const LANGUAGE_NAMES = {
  ru:'Русский', en:'English', es:'Español', it:'Italiano', de:'Deutsch',
  fr:'Français', zh:'中文（简体）', kk:'Қазақша', pt:'Português',
  ja:'日本語', ko:'한국어', id:'Bahasa Indonesia'
};
const phrases = [
'Главная','Друзья','Клуб','Профиль',
'Пора сделать ход','Продумай путь. Перехвати инициативу.','ГОТОВ К ИГРЕ',
'Недельная цель · 3 победы','В процессе','Выполнено',
'Быстрая партия','Сразись с ИИ · выбери сложность перед стартом',
'ВЫБЕРИ СОПЕРНИКА','Друг рядом','Два игрока на одном устройстве','ЛОКАЛЬНАЯ ИГРА',
'Онлайн с другом','Комната по приглашению или коду','БЕТА · ДРУЗЬЯ',
'ТРЕНИРОВКА И ОБУЧЕНИЕ','Свободная тренировка','Отрабатывай тактику без награды за матч',
'Правила и обучение','Ходы, прыжки, барьеры и стратегия',
'СКОРО В GAL RUSH','В РАЗРАБОТКЕ','Случайный подбор соперника',
'Публичный рейтинг и турниры','Сезонные таблицы','Покупки за реальные деньги',
'Помощь','Условия','Конфиденциальность',
'ЦЕНТР СОРЕВНОВАНИЙ','Задача дня · миссии · ранг · история матчей',
'Открыть центр миссий','Сезонный пропуск · 30 уровней',
'Клуб игрока','ОБЗОР','ЗАДАНИЯ','МАГАЗИН','СТАТИСТИКА','НАСТРОЙКИ',
'ТВОЙ ПРОГРЕСС','БЫСТРЫЙ ДОСТУП','Миссии и награды','Задания дня · задачи недели',
'Магазин и коллекция','Темы · рамки · поле · эффекты',
'Матчи','Победы','Коллекция','Уровень',
'Язык интерфейса','Выбери язык интерфейса.',
'Звук и отклик','Звуки игры','Виброотклик','ВНЕШНИЙ ВИД',
'Меньше анимаций','Высокий контраст','Крупные кнопки','Компактный интерфейс',
'Координаты поля','Экспорт профиля','Импорт профиля',
'Настрой GAL RUSH под себя','Изменения сохраняются на этом устройстве сразу после переключения.',
'Тактическая задача дня','Еженедельное событие',
'АККАУНТ GAL RUSH','ПРОФИЛЬ ИГРОКА','ТВОЙ USERNAME','СОХРАНИТЬ ИМЯ',
'ДРУЗЬЯ И ЗАЯВКИ','ДОБАВИТЬ ИГРОКА','ОТПРАВИТЬ ЗАЯВКУ',
'ПРИГЛАШЕНИЯ В ИГРУ','ПРИНЯТЬ','СОЗДАТЬ КОМНАТУ','ВОЙТИ ПО КОДУ',
'СКОПИРОВАТЬ КОД','ЗАКРЫТЬ КОМНАТУ','ПОДКЛЮЧИТЬСЯ','ПРАВИЛА ОНЛАЙНА',
'ВНУТРЕННИЕ ПОКУПКИ','Против компьютера','Два игрока','Сложность',
'Лёгкая','Средняя','Сложная','Эксперт','Играть','Закрыть','Режимы',
'Классический режим','Режим углов','Режим центра','Доступно сейчас',
'Подсказка','Повторы партий','Открыть повторы','Сейчас подсказка недоступна.',
'Лучший шаг:','Лучший барьер:'
];
const packs = {
en:[
'Home','Friends','Club','Profile',
'Your move','Plan your route. Take the initiative.','READY TO PLAY',
'Weekly goal · 3 wins','In progress','Completed',
'Quick match','Play the AI · choose difficulty before starting',
'CHOOSE OPPONENT','Pass & play','Two players on one device','LOCAL GAME',
'Play with a friend','Invite or room-code match','BETA · FRIENDS',
'TRAINING & LEARNING','Free practice','Practice tactics without match rewards',
'Rules & tutorial','Moves, jumps, walls and strategy',
'COMING TO GAL RUSH','IN DEVELOPMENT','Random matchmaking',
'Public rankings & tournaments','Season leaderboards','Real-money purchases',
'Help','Terms','Privacy',
'COMPETITION CENTER','Daily puzzle · quests · rank · match history',
'Open mission center','Season Pass · 30 levels',
'Player Club','OVERVIEW','QUESTS','STORE','STATS','SETTINGS',
'YOUR PROGRESS','QUICK ACCESS','Missions & rewards','Daily and weekly goals',
'Store & collection','Themes · frames · board · effects',
'Matches','Wins','Collection','Level',
'Interface language','Choose your interface language.',
'SOUND & FEEDBACK','Game sounds','Haptic feedback','APPEARANCE',
'Reduce animations','High contrast','Large buttons','Compact interface',
'Board coordinates','Export profile','Import profile',
'Customize GAL RUSH','Changes are saved on this device as soon as you switch them.',
'Daily tactical puzzle','Weekly event',
'GAL RUSH ACCOUNT','PLAYER PROFILE','YOUR USERNAME','SAVE NAME',
'FRIENDS & REQUESTS','ADD PLAYER','SEND REQUEST',
'GAME INVITATIONS','ACCEPT','CREATE ROOM','JOIN BY CODE',
'COPY ROOM CODE','CLOSE ROOM','CONNECT','ONLINE RULES',
'IN-APP PURCHASES','Play vs computer','Two players','Difficulty',
'Easy','Normal','Hard','Expert','Play','Close','Game modes',
'Classic mode','Corner mode','Center mode','Available now',
'Hint','Match replays','Open replays','Hint is not available right now.',
'Best move:','Best wall:'
],
es:[
'Inicio','Amigos','Club','Perfil',
'Tu turno','Planea tu ruta. Toma la iniciativa.','LISTO PARA JUGAR',
'Objetivo semanal · 3 victorias','En curso','Completado',
'Partida rápida','Juega contra la IA · elige la dificultad antes de empezar',
'ELEGIR RIVAL','Dos jugadores','Dos jugadores en un dispositivo','JUEGO LOCAL',
'Jugar con un amigo','Partida por invitación o código','BETA · AMIGOS',
'ENTRENAMIENTO Y APRENDIZAJE','Práctica libre','Practica tácticas sin recompensas de partida',
'Reglas y tutorial','Movimientos, saltos, barreras y estrategia',
'PRÓXIMAMENTE EN GAL RUSH','EN DESARROLLO','Emparejamiento aleatorio',
'Clasificación y torneos públicos','Clasificación de temporada','Compras con dinero real',
'Ayuda','Condiciones','Privacidad',
'CENTRO DE COMPETICIÓN','Reto diario · misiones · rango · historial',
'Abrir centro de misiones','Pase de temporada · 30 niveles',
'Club del jugador','RESUMEN','MISIONES','TIENDA','ESTADÍSTICAS','AJUSTES',
'TU PROGRESO','ACCESO RÁPIDO','Misiones y recompensas','Objetivos diarios y semanales',
'Tienda y colección','Temas · marcos · tablero · efectos',
'Partidas','Victorias','Colección','Nivel',
'Idioma de la interfaz','Elige el idioma de la interfaz.',
'Sonido y respuesta','Sonidos del juego','Vibración','ASPECTO',
'Reducir animaciones','Alto contraste','Botones grandes','Interfaz compacta',
'Coordenadas del tablero','Exportar perfil','Importar perfil',
'Personaliza GAL RUSH','Los cambios se guardan en este dispositivo al instante.',
'Reto táctico diario','Evento semanal',
'CUENTA GAL RUSH','PERFIL DEL JUGADOR','TU NOMBRE DE USUARIO','GUARDAR NOMBRE',
'AMIGOS Y SOLICITUDES','AÑADIR JUGADOR','ENVIAR SOLICITUD',
'INVITACIONES DE JUEGO','ACEPTAR','CREAR SALA','UNIRSE CON CÓDIGO',
'COPIAR CÓDIGO','CERRAR SALA','CONECTAR','REGLAS EN LÍNEA',
'COMPRAS DENTRO DE LA APP','Jugar contra el ordenador','Dos jugadores','Dificultad',
'Fácil','Normal','Difícil','Experto','Jugar','Cerrar','Modos de juego',
'Modo clásico','Modo esquinas','Modo centro','Disponible ahora',
'Pista','Repeticiones','Abrir repeticiones','La pista no está disponible ahora.',
'Mejor movimiento:','Mejor barrera:'
],
it:[
'Home','Amici','Club','Profilo',
'È il tuo turno','Pianifica il percorso. Prendi l’iniziativa.','PRONTO A GIOCARE',
'Obiettivo settimanale · 3 vittorie','In corso','Completato',
'Partita rapida','Sfida l’IA · scegli la difficoltà prima di iniziare',
'SCEGLI AVVERSARIO','Due giocatori','Due giocatori sullo stesso dispositivo','PARTITA LOCALE',
'Gioca con un amico','Partita tramite invito o codice','BETA · AMICI',
'ALLENAMENTO E GUIDE','Allenamento libero','Esercitati senza ricompense partita',
'Regole e tutorial','Mosse, salti, barriere e strategia',
'IN ARRIVO SU GAL RUSH','IN SVILUPPO','Abbinamento casuale',
'Classifiche e tornei pubblici','Classifiche stagionali','Acquisti con denaro reale',
'Aiuto','Termini','Privacy',
'CENTRO COMPETIZIONI','Sfida giornaliera · missioni · grado · cronologia',
'Apri il centro missioni','Pass stagionale · 30 livelli',
'Club del giocatore','PANORAMICA','MISSIONI','NEGOZIO','STATISTICHE','IMPOSTAZIONI',
'IL TUO PROGRESSO','ACCESSO RAPIDO','Missioni e ricompense','Obiettivi giornalieri e settimanali',
'Negozio e collezione','Temi · cornici · tavola · effetti',
'Partite','Vittorie','Collezione','Livello',
'Lingua interfaccia','Scegli la lingua dell’interfaccia.',
'AUDIO E RISPOSTA','Suoni di gioco','Feedback aptico','ASPETTO',
'Riduci animazioni','Contrasto elevato','Pulsanti grandi','Interfaccia compatta',
'Coordinate della tavola','Esporta profilo','Importa profilo',
'Personalizza GAL RUSH','Le modifiche vengono salvate subito su questo dispositivo.',
'Enigma tattico giornaliero','Evento settimanale',
'ACCOUNT GAL RUSH','PROFILO GIOCATORE','IL TUO USERNAME','SALVA NOME',
'AMICI E RICHIESTE','AGGIUNGI GIOCATORE','INVIA RICHIESTA',
'INVITI DI GIOCO','ACCETTA','CREA STANZA','UNISCITI CON CODICE',
'COPIA CODICE','CHIUDI STANZA','CONNETTI','REGOLE ONLINE',
'ACQUISTI IN-APP','Gioca contro il computer','Due giocatori','Difficoltà',
'Facile','Normale','Difficile','Esperto','Gioca','Chiudi','Modalità di gioco',
'Modalità classica','Modalità angoli','Modalità centro','Disponibile ora',
'Suggerimento','Replay delle partite','Apri replay','Suggerimento non disponibile al momento.',
'Mossa migliore:','Migliore barriera:'
],
de:[
'Start','Freunde','Club','Profil',
'Du bist am Zug','Plane deinen Weg. Übernimm die Initiative.','BEREIT ZUM SPIELEN',
'Wochenziel · 3 Siege','In Bearbeitung','Abgeschlossen',
'Schnelles Spiel','Spiele gegen die KI · wähle vor dem Start den Schwierigkeitsgrad',
'GEGNER WÄHLEN','Zwei Spieler','Zwei Spieler auf einem Gerät','LOKALES SPIEL',
'Mit Freund spielen','Einladung oder Raumcode','BETA · FREUNDE',
'TRAINING & LERNEN','Freies Training','Taktik ohne Spielbelohnungen üben',
'Regeln & Anleitung','Züge, Sprünge, Mauern und Strategie',
'BALD IN GAL RUSH','IN ENTWICKLUNG','Zufällige Gegnersuche',
'Öffentliche Ranglisten & Turniere','Saisonranglisten','Käufe mit echtem Geld',
'Hilfe','Nutzungsbedingungen','Datenschutz',
'WETTKAMPFZENTRUM','Tagesaufgabe · Missionen · Rang · Spielverlauf',
'Missionszentrum öffnen','Saisonpass · 30 Stufen',
'Spieler-Club','ÜBERSICHT','AUFGABEN','SHOP','STATISTIK','EINSTELLUNGEN',
'DEIN FORTSCHRITT','SCHNELLZUGRIFF','Missionen & Belohnungen','Tages- und Wochenziele',
'Shop & Sammlung','Themen · Rahmen · Brett · Effekte',
'Spiele','Siege','Sammlung','Level',
'Anzeigesprache','Wähle die Sprache der Oberfläche.',
'SOUND & FEEDBACK','Spielgeräusche','Haptisches Feedback','DARSTELLUNG',
'Animationen reduzieren','Hoher Kontrast','Große Schaltflächen','Kompakte Oberfläche',
'Brettkoordinaten','Profil exportieren','Profil importieren',
'GAL RUSH anpassen','Änderungen werden sofort auf diesem Gerät gespeichert.',
'Tägliches Taktikrätsel','Wöchentliches Event',
'GAL RUSH-KONTO','SPIELERPROFIL','DEIN BENUTZERNAME','NAMEN SPEICHERN',
'FREUNDE & ANFRAGEN','SPIELER HINZUFÜGEN','ANFRAGE SENDEN',
'SPIELEINLADUNGEN','ANNEHMEN','RAUM ERSTELLEN','MIT CODE BEITRETEN',
'RAUMCODE KOPIEREN','RAUM SCHLIESSEN','VERBINDEN','ONLINE-REGELN',
'IN-APP-KÄUFE','Gegen Computer spielen','Zwei Spieler','Schwierigkeit',
'Einfach','Normal','Schwer','Experte','Spielen','Schließen','Spielmodi',
'Klassischer Modus','Ecken-Modus','Zentrum-Modus','Jetzt verfügbar',
'Tipp','Spielwiederholungen','Wiederholungen öffnen','Tipp momentan nicht verfügbar.',
'Bester Zug:','Beste Mauer:'
],
fr:[
'Accueil','Amis','Club','Profil',
'À toi de jouer','Prépare ton parcours. Prends l’initiative.','PRÊT À JOUER',
'Objectif hebdomadaire · 3 victoires','En cours','Terminé',
'Partie rapide','Affronte l’IA · choisis la difficulté avant de commencer',
'CHOISIR UN ADVERSAIRE','Deux joueurs','Deux joueurs sur un appareil','JEU LOCAL',
'Jouer avec un ami','Partie par invitation ou code','BÊTA · AMIS',
'ENTRAÎNEMENT ET APPRENTISSAGE','Entraînement libre','Entraîne-toi sans récompense de match',
'Règles et tutoriel','Déplacements, sauts, barrières et stratégie',
'BIENTÔT DANS GAL RUSH','EN DÉVELOPPEMENT','Matchmaking aléatoire',
'Classements et tournois publics','Classements saisonniers','Achats en argent réel',
'Aide','Conditions','Confidentialité',
'CENTRE DE COMPÉTITION','Défi du jour · missions · rang · historique',
'Ouvrir les missions','Pass saisonnier · 30 niveaux',
'Club du joueur','APERÇU','MISSIONS','BOUTIQUE','STATISTIQUES','PARAMÈTRES',
'TA PROGRESSION','ACCÈS RAPIDE','Missions et récompenses','Objectifs quotidiens et hebdomadaires',
'Boutique et collection','Thèmes · cadres · plateau · effets',
'Parties','Victoires','Collection','Niveau',
'Langue de l’interface','Choisis la langue de l’interface.',
'SON ET RETOUR','Sons du jeu','Retour haptique','APPARENCE',
'Réduire les animations','Contraste élevé','Grands boutons','Interface compacte',
'Coordonnées du plateau','Exporter le profil','Importer le profil',
'Personnaliser GAL RUSH','Les modifications sont enregistrées immédiatement sur cet appareil.',
'Énigme tactique du jour','Événement hebdomadaire',
'COMPTE GAL RUSH','PROFIL DU JOUEUR','TON NOM D’UTILISATEUR','ENREGISTRER LE NOM',
'AMIS ET DEMANDES','AJOUTER UN JOUEUR','ENVOYER UNE DEMANDE',
'INVITATIONS DE JEU','ACCEPTER','CRÉER UNE SALLE','REJOINDRE PAR CODE',
'COPIER LE CODE','FERMER LA SALLE','CONNECTER','RÈGLES EN LIGNE',
'ACHATS INTÉGRÉS','Jouer contre l’ordinateur','Deux joueurs','Difficulté',
'Facile','Normal','Difficile','Expert','Jouer','Fermer','Modes de jeu',
'Mode classique','Mode des coins','Mode centre','Disponible maintenant',
'Indice','Replays des parties','Ouvrir les replays','Indice indisponible pour le moment.',
'Meilleur coup :','Meilleure barrière :'
],
zh:[
'主页','好友','俱乐部','个人资料',
'轮到你了','规划路线，掌握主动。','准备开始',
'每周目标 · 3 场胜利','进行中','已完成',
'快速对局','挑战 AI · 开始前选择难度',
'选择对手','本地双人','两名玩家共用一台设备','本地游戏',
'与好友对战','通过邀请或房间代码对战','好友测试版',
'训练与教学','自由练习','练习战术，不获得对局奖励',
'规则与教程','移动、跳跃、障碍与策略',
'即将加入 GAL RUSH','开发中','随机匹配',
'公开排行榜与锦标赛','赛季排行榜','真实货币购买',
'帮助','使用条款','隐私',
'竞技中心','每日谜题 · 任务 · 段位 · 对局记录',
'打开任务中心','赛季通行证 · 30 级',
'玩家俱乐部','总览','任务','商店','统计','设置',
'你的进度','快捷入口','任务与奖励','每日和每周目标',
'商店与收藏','主题 · 边框 · 棋盘 · 特效',
'对局','胜利','收藏','等级',
'界面语言','选择界面语言。',
'声音与反馈','游戏音效','触觉反馈','外观',
'减少动画','高对比度','大按钮','紧凑界面',
'棋盘坐标','导出资料','导入资料',
'自定义 GAL RUSH','更改后会立即保存在此设备上。',
'每日战术谜题','每周活动',
'GAL RUSH 账号','玩家资料','你的用户名','保存名称',
'好友与申请','添加玩家','发送请求',
'游戏邀请','接受','创建房间','输入代码加入',
'复制房间代码','关闭房间','连接','在线规则',
'应用内购买','对战电脑','双人游戏','难度',
'简单','普通','困难','专家','开始游戏','关闭','游戏模式',
'经典模式','角落模式','中心模式','当前可用',
'提示','对局回放','打开回放','当前无法提供提示。',
'最佳移动：','最佳障碍：'
],
kk:[
'Басты бет','Достар','Клуб','Профиль',
'Сенің жүрісің','Жолыңды жоспарла. Бастаманы қолға ал.','ОЙНАУҒА ДАЙЫН',
'Апталық мақсат · 3 жеңіс','Орындалуда','Орындалды',
'Жылдам ойын','ЖИ-мен ойна · бастамас бұрын қиындықты таңда',
'ҚАРСЫЛАСТЫ ТАҢДА','Екі ойыншы','Бір құрылғыда екі ойыншы','ЖЕРГІЛІКТІ ОЙЫН',
'Доспен ойнау','Шақыру немесе бөлме коды арқылы','БЕТА · ДОСТАР',
'ЖАТТЫҒУ ЖӘНЕ ҮЙРЕНУ','Еркін жаттығу','Матч сыйақысынсыз тактиканы жаттықтыр',
'Ережелер мен нұсқаулық','Жүрістер, секірулер, бөгеттер және стратегия',
'GAL RUSH ЖАҚЫНДА','ӘЗІРЛЕНУДЕ','Кездейсоқ қарсылас іздеу',
'Ашық рейтингтер мен турнирлер','Маусымдық рейтинг','Нақты ақшаға сатып алу',
'Көмек','Шарттар','Құпиялық',
'ЖАРЫС ОРТАЛЫҒЫ','Күнделікті тапсырма · миссиялар · дәреже · матч тарихы',
'Миссиялар орталығын ашу','Маусымдық билет · 30 деңгей',
'Ойыншы клубы','ШОЛУ','ТАПСЫРМАЛАР','ДҮКЕН','СТАТИСТИКА','БАПТАУЛАР',
'СЕНІҢ ІЛГЕРІЛЕУІҢ','ЖЫЛДАМ ҚОЛЖЕТІМ','Миссиялар мен сыйақылар','Күнделікті және апталық мақсаттар',
'Дүкен және жинақ','Тақырыптар · жақтаулар · тақта · әсерлер',
'Матчтар','Жеңістер','Жинақ','Деңгей',
'Интерфейс тілі','Интерфейс тілін таңда.',
'ДЫБЫС ЖӘНЕ КЕРІ БАЙЛАНЫС','Ойын дыбыстары','Діріл кері байланысы','СЫРТҚЫ КӨРІНІС',
'Анимацияны азайту','Жоғары контраст','Үлкен батырмалар','Ықшам интерфейс',
'Тақта координаттары','Профильді экспорттау','Профильді импорттау',
'GAL RUSH баптау','Өзгерістер осы құрылғыда бірден сақталады.',
'Күнделікті тактикалық тапсырма','Апталық оқиға',
'GAL RUSH ТІРКЕЛГІСІ','ОЙЫНШЫ ПРОФИЛІ','СЕНІҢ USERNAME','АТЫН САҚТАУ',
'ДОСТАР ЖӘНЕ СҰРАУЫТАР','ОЙЫНШЫ ҚОСУ','СҰРАУ ЖІБЕРУ',
'ОЙЫН ШАҚЫРУЛАРЫ','ҚАБЫЛДАУ','БӨЛМЕ ҚҰРУ','КОДПЕН ҚОСЫЛУ',
'БӨЛМЕ КОДЫН КӨШІРУ','БӨЛМЕНІ ЖАБУ','ҚОСЫЛУ','ОНЛАЙН ЕРЕЖЕЛЕРІ',
'ҚОСЫМША ІШІНДЕГІ САТЫП АЛУЛАР','Компьютерге қарсы ойнау','Екі ойыншы','Қиындық',
'Оңай','Қалыпты','Қиын','Сарапшы','Ойнау','Жабу','Ойын режимдері',
'Классикалық режим','Бұрыш режимі','Орталық режим','Қазір қолжетімді',
'Кеңес','Матч қайталамалары','Қайталауларды ашу','Қазір кеңес қолжетімсіз.',
'Ең жақсы жүріс:','Ең жақсы бөгет:'
],
pt:[
'Início','Amigos','Clube','Perfil',
'Sua vez','Planeje o caminho. Tome a iniciativa.','PRONTO PARA JOGAR',
'Meta semanal · 3 vitórias','Em andamento','Concluído',
'Partida rápida','Jogue contra a IA · escolha a dificuldade antes de começar',
'ESCOLHER OPONENTE','Dois jogadores','Dois jogadores em um dispositivo','JOGO LOCAL',
'Jogar com amigo','Partida por convite ou código','BETA · AMIGOS',
'TREINO E APRENDIZADO','Treino livre','Pratique táticas sem recompensas de partida',
'Regras e tutorial','Movimentos, saltos, barreiras e estratégia',
'EM BREVE NO GAL RUSH','EM DESENVOLVIMENTO','Pareamento aleatório',
'Classificações e torneios públicos','Classificações da temporada','Compras com dinheiro real',
'Ajuda','Termos','Privacidade',
'CENTRO DE COMPETIÇÃO','Desafio diário · missões · nível · histórico',
'Abrir centro de missões','Passe de temporada · 30 níveis',
'Clube do jogador','VISÃO GERAL','MISSÕES','LOJA','ESTATÍSTICAS','CONFIGURAÇÕES',
'SEU PROGRESSO','ACESSO RÁPIDO','Missões e recompensas','Metas diárias e semanais',
'Loja e coleção','Temas · molduras · tabuleiro · efeitos',
'Partidas','Vitórias','Coleção','Nível',
'Idioma da interface','Escolha o idioma da interface.',
'SOM E RETORNO','Sons do jogo','Resposta tátil','APARÊNCIA',
'Reduzir animações','Alto contraste','Botões grandes','Interface compacta',
'Coordenadas do tabuleiro','Exportar perfil','Importar perfil',
'Personalize o GAL RUSH','As alterações são salvas neste dispositivo imediatamente.',
'Desafio tático diário','Evento semanal',
'CONTA GAL RUSH','PERFIL DO JOGADOR','SEU NOME DE USUÁRIO','SALVAR NOME',
'AMIGOS E SOLICITAÇÕES','ADICIONAR JOGADOR','ENVIAR SOLICITAÇÃO',
'CONVITES DE JOGO','ACEITAR','CRIAR SALA','ENTRAR COM CÓDIGO',
'COPIAR CÓDIGO','FECHAR SALA','CONECTAR','REGRAS ONLINE',
'COMPRAS NO APLICATIVO','Jogar contra o computador','Dois jogadores','Dificuldade',
'Fácil','Normal','Difícil','Especialista','Jogar','Fechar','Modos de jogo',
'Modo clássico','Modo dos cantos','Modo central','Disponível agora',
'Dica','Replays das partidas','Abrir replays','Dica indisponível no momento.',
'Melhor jogada:','Melhor barreira:'
],
ja:[
'ホーム','フレンド','クラブ','プロフィール',
'あなたの手番です','ルートを考え、主導権を握ろう。','プレイ準備完了',
'週間目標 · 3勝','進行中','完了',
'クイック対戦','AIと対戦 · 開始前に難易度を選択',
'対戦相手を選択','2人プレイ','1台の端末で2人プレイ','ローカル対戦',
'フレンドと対戦','招待またはルームコードで対戦','ベータ · フレンド',
'トレーニングと学習','フリートレーニング','試合報酬なしで戦術を練習',
'ルールとチュートリアル','移動、ジャンプ、壁、戦略',
'GAL RUSHに近日登場','開発中','ランダムマッチング',
'公開ランキングと大会','シーズンランキング','実際のお金で購入',
'ヘルプ','利用規約','プライバシー',
'対戦センター','デイリーパズル · ミッション · ランク · 対戦履歴',
'ミッションセンターを開く','シーズンパス · 30レベル',
'プレイヤークラブ','概要','ミッション','ショップ','統計','設定',
'あなたの進捗','クイックアクセス','ミッションと報酬','デイリー・ウィークリー目標',
'ショップとコレクション','テーマ · フレーム · ボード · エフェクト',
'対戦数','勝利','コレクション','レベル',
'表示言語','表示言語を選択してください。',
'サウンドと操作感','ゲーム音','触覚フィードバック','外観',
'アニメーションを減らす','ハイコントラスト','大きなボタン','コンパクト表示',
'ボード座標','プロフィールをエクスポート','プロフィールをインポート',
'GAL RUSHをカスタマイズ','変更はこの端末にすぐ保存されます。',
'デイリー戦術パズル','週間イベント',
'GAL RUSHアカウント','プレイヤープロフィール','ユーザー名','名前を保存',
'フレンドと申請','プレイヤーを追加','申請を送信',
'ゲーム招待','承認','ルームを作成','コードで参加',
'ルームコードをコピー','ルームを閉じる','接続','オンラインルール',
'アプリ内購入','コンピューターと対戦','2人プレイ','難易度',
'かんたん','ふつう','むずかしい','エキスパート','プレイ','閉じる','ゲームモード',
'クラシックモード','コーナーモード','センターモード','現在利用可能',
'ヒント','対戦リプレイ','リプレイを開く','現在ヒントを利用できません。',
'最善手：','最善の壁：'
],
ko:[
'홈','친구','클럽','프로필',
'당신의 차례입니다','경로를 계획하고 주도권을 잡으세요.','플레이 준비 완료',
'주간 목표 · 3승','진행 중','완료',
'빠른 대전','AI와 대전 · 시작 전에 난이도를 선택하세요',
'상대 선택','두 명 플레이','한 기기에서 두 명 플레이','로컬 게임',
'친구와 대전','초대 또는 방 코드 대전','베타 · 친구',
'훈련 및 학습','자유 연습','경기 보상 없이 전술 연습',
'규칙 및 튜토리얼','이동, 점프, 장벽 및 전략',
'GAL RUSH에 곧 추가','개발 중','무작위 매칭',
'공개 순위 및 토너먼트','시즌 순위표','실제 화폐 구매',
'도움말','약관','개인정보',
'대전 센터','오늘의 퍼즐 · 미션 · 등급 · 경기 기록',
'미션 센터 열기','시즌 패스 · 30레벨',
'플레이어 클럽','개요','퀘스트','상점','통계','설정',
'나의 진행 상황','빠른 실행','미션 및 보상','일일 및 주간 목표',
'상점 및 컬렉션','테마 · 프레임 · 보드 · 효과',
'경기','승리','컬렉션','레벨',
'인터페이스 언어','인터페이스 언어를 선택하세요.',
'사운드 및 피드백','게임 사운드','진동 피드백','외관',
'애니메이션 줄이기','고대비','큰 버튼','간결한 인터페이스',
'보드 좌표','프로필 내보내기','프로필 가져오기',
'GAL RUSH 사용자 설정','변경 사항은 이 기기에 즉시 저장됩니다.',
'오늘의 전술 퍼즐','주간 이벤트',
'GAL RUSH 계정','플레이어 프로필','사용자 이름','이름 저장',
'친구 및 요청','플레이어 추가','요청 보내기',
'게임 초대','수락','방 만들기','코드로 참가',
'방 코드 복사','방 닫기','연결','온라인 규칙',
'인앱 구매','컴퓨터와 대전','두 명 플레이','난이도',
'쉬움','보통','어려움','전문가','플레이','닫기','게임 모드',
'클래식 모드','코너 모드','센터 모드','현재 이용 가능',
'힌트','경기 리플레이','리플레이 열기','지금은 힌트를 사용할 수 없습니다.',
'최선의 수:','최적의 장벽:'
],
id:[
'Beranda','Teman','Klub','Profil',
'Giliranmu','Rencanakan jalur. Ambil inisiatif.','SIAP BERMAIN',
'Target mingguan · 3 kemenangan','Berlangsung','Selesai',
'Pertandingan cepat','Lawan AI · pilih tingkat kesulitan sebelum mulai',
'PILIH LAWAN','Dua pemain','Dua pemain di satu perangkat','PERMAINAN LOKAL',
'Bermain dengan teman','Pertandingan lewat undangan atau kode','BETA · TEMAN',
'LATIHAN & PEMBELAJARAN','Latihan bebas','Latih taktik tanpa hadiah pertandingan',
'Aturan & tutorial','Langkah, lompatan, penghalang, dan strategi',
'SEGERA HADIR DI GAL RUSH','DALAM PENGEMBANGAN','Pencarian lawan acak',
'Peringkat & turnamen publik','Papan peringkat musim','Pembelian dengan uang sungguhan',
'Bantuan','Ketentuan','Privasi',
'PUSAT KOMPETISI','Teka-teki harian · misi · peringkat · riwayat',
'Buka pusat misi','Season Pass · 30 level',
'Klub pemain','RINGKASAN','MISI','TOKO','STATISTIK','PENGATURAN',
'PROGRESMU','AKSES CEPAT','Misi & hadiah','Target harian dan mingguan',
'Toko & koleksi','Tema · bingkai · papan · efek',
'Pertandingan','Kemenangan','Koleksi','Level',
'Bahasa antarmuka','Pilih bahasa antarmuka.',
'SUARA & UMPAN BALIK','Suara permainan','Umpan balik getar','TAMPILAN',
'Kurangi animasi','Kontras tinggi','Tombol besar','Antarmuka ringkas',
'Koordinat papan','Ekspor profil','Impor profil',
'Atur GAL RUSH','Perubahan langsung disimpan di perangkat ini.',
'Teka-teki taktik harian','Acara mingguan',
'AKUN GAL RUSH','PROFIL PEMAIN','USERNAME-MU','SIMPAN NAMA',
'TEMAN & PERMINTAAN','TAMBAH PEMAIN','KIRIM PERMINTAAN',
'UNDANGAN PERMAINAN','TERIMA','BUAT RUANGAN','GABUNG DENGAN KODE',
'SALIN KODE RUANGAN','TUTUP RUANGAN','HUBUNGKAN','ATURAN ONLINE',
'PEMBELIAN DALAM APLIKASI','Lawan komputer','Dua pemain','Kesulitan',
'Mudah','Normal','Sulit','Ahli','Mainkan','Tutup','Mode permainan',
'Mode klasik','Mode sudut','Mode tengah','Tersedia sekarang',
'Petunjuk','Replay pertandingan','Buka replay','Petunjuk tidak tersedia saat ini.',
'Langkah terbaik:','Penghalang terbaik:'
]
};


const extraPhrases = [
  'Выбери режим','Все доступные режимы работают без регистрации.','Сложность ИИ',
  'Два игрока рядом','Передавайте устройство по очереди · офлайн',
  'Классическая партия против ИИ · 4 уровня сложности',
  'Свободная тренировка','Без ограничения количества барьеров · без рейтинга',
  'Повторы прошлых партий','Подбор случайного соперника и турниры появятся после серверной проверки.',
  'Маршрут от угла к углу','Захвати центральную клетку'
];
const extraPacks = {
  en:['Choose a mode','All available modes work without registration.','AI difficulty','Two players nearby','Take turns using one device · offline','Classic match vs AI · 4 difficulty levels','Free practice','Unlimited walls · unranked','Previous match replays','Random matchmaking and tournaments will arrive after server-side match validation.','Route from corner to corner','Capture the center cell'],
  es:['Elige un modo','Todos los modos disponibles funcionan sin registro.','Dificultad de la IA','Dos jugadores cerca','Turnaos para usar un dispositivo · sin conexión','Partida clásica contra IA · 4 niveles de dificultad','Práctica libre','Barreras ilimitadas · sin clasificación','Repeticiones anteriores','El emparejamiento aleatorio y los torneos llegarán tras validar las partidas en el servidor.','Ruta de esquina a esquina','Captura la casilla central'],
  it:['Scegli una modalità','Tutte le modalità disponibili funzionano senza registrazione.','Difficoltà IA','Due giocatori vicini','Usate il dispositivo a turno · offline','Partita classica contro IA · 4 livelli di difficoltà','Allenamento libero','Barriere illimitate · senza classifica','Replay precedenti','Abbinamento casuale e tornei arriveranno dopo la convalida delle partite sul server.','Percorso da angolo ad angolo','Conquista la casella centrale'],
  de:['Modus wählen','Alle verfügbaren Modi funktionieren ohne Registrierung.','KI-Schwierigkeit','Zwei Spieler nebeneinander','Gerät abwechselnd nutzen · offline','Klassisches Spiel gegen KI · 4 Schwierigkeitsstufen','Freies Training','Unbegrenzte Mauern · ohne Rangliste','Frühere Spielwiederholungen','Zufällige Gegnersuche und Turniere folgen nach der serverseitigen Spielprüfung.','Weg von Ecke zu Ecke','Erobere das mittlere Feld'],
  fr:['Choisir un mode','Tous les modes disponibles fonctionnent sans inscription.','Difficulté de l’IA','Deux joueurs côte à côte','Passez-vous le même appareil · hors ligne','Partie classique contre l’IA · 4 niveaux de difficulté','Entraînement libre','Barrières illimitées · sans classement','Replays précédents','Le matchmaking aléatoire et les tournois arriveront après validation des parties côté serveur.','Trajet d’un coin à l’autre','Capture la case centrale'],
  zh:['选择模式','所有可用模式均无需注册。','AI 难度','本地双人对战','轮流使用同一设备 · 离线','经典 AI 对局 · 4 个难度等级','自由练习','障碍无限 · 不计排名','历史对局回放','服务器验证对局后将推出随机匹配和锦标赛。','从一个角到另一个角','占领中心格'],
  kk:['Режимді таңда','Барлық қолжетімді режимдер тіркелусіз жұмыс істейді.','ЖИ қиындығы','Қатар ойнайтын екі ойыншы','Құрылғыны кезекпен пайдаланыңдар · офлайн','ЖИ-ге қарсы классикалық матч · 4 қиындық деңгейі','Еркін жаттығу','Шектеусіз бөгет · рейтингсіз','Алдыңғы матчтардың қайталанымы','Кездейсоқ қарсылас іздеу мен турнирлер серверлік тексеруден кейін қосылады.','Бұрыштан бұрышқа бағыт','Орталық ұяшықты басып ал'],
  pt:['Escolha um modo','Todos os modos disponíveis funcionam sem cadastro.','Dificuldade da IA','Dois jogadores próximos','Revezem o uso de um dispositivo · offline','Partida clássica contra IA · 4 níveis de dificuldade','Treino livre','Barreiras ilimitadas · sem classificação','Replays anteriores','Pareamento aleatório e torneios chegarão após a validação das partidas no servidor.','Rota de canto a canto','Conquiste a célula central'],
  ja:['モードを選択','利用可能なモードはすべて登録不要です。','AIの難易度','近くの2人プレイ','1台の端末を交代で使用 · オフライン','AIとのクラシック対戦 · 難易度4段階','フリートレーニング','壁の数は無制限 · ランク対象外','過去の対戦リプレイ','サーバーで対局を検証した後、ランダムマッチと大会を追加します。','角から角へのルート','中央のマスを占領'],
  ko:['모드 선택','사용 가능한 모든 모드는 가입 없이 이용할 수 있습니다.','AI 난이도','가까이서 두 명 플레이','한 기기를 번갈아 사용 · 오프라인','AI 클래식 대전 · 난이도 4단계','자유 연습','장벽 무제한 · 랭킹 제외','이전 경기 리플레이','서버에서 경기 검증 후 무작위 매칭과 토너먼트가 추가됩니다.','모서리에서 모서리로 이동','중앙 칸 점령'],
  id:['Pilih mode','Semua mode yang tersedia dapat dimainkan tanpa registrasi.','Kesulitan AI','Dua pemain berdampingan','Gunakan satu perangkat secara bergantian · offline','Pertandingan klasik melawan AI · 4 tingkat kesulitan','Latihan bebas','Penghalang tanpa batas · tanpa peringkat','Replay pertandingan sebelumnya','Pencarian lawan acak dan turnamen akan hadir setelah validasi pertandingan di server.','Rute dari sudut ke sudut','Kuasai kotak tengah']
};
phrases.push(...extraPhrases);
for (const [code, list] of Object.entries(extraPacks)) {
  if (!packs[code] || list.length !== extraPhrases.length) throw new Error('GAL RUSH extra locale mismatch: '+code);
  packs[code].push(...list);
}


const dictionaries = {};
for (const [locale, list] of Object.entries(packs)) {
  if (list.length !== phrases.length) throw new Error('GAL RUSH locale length mismatch: '+locale+' '+list.length+'/'+phrases.length);
  dictionaries[locale] = new Map(phrases.map((key,index)=>[key,list[index]]));
}
let locale = 'ru';
try {
  const saved = localStorage.getItem(LOCALE_KEY);
  if (saved && LANGUAGE_NAMES[saved]) locale = saved;
} catch {}
const textCache = new WeakMap();
const attrCache = new WeakMap();
let translateFrame = 0;
let startingQuoridorV2Match = false;
const roots = () => document.body;

function translated(source) {
  const dict = dictionaries[locale];
  if (!dict || locale === 'ru') return source;
  const exact = dict.get(source.trim());
  if (exact) {
    const lead = (source.match(/^\s*/) || [''])[0];
    const tail = (source.match(/\s*$/) || [''])[0];
    return lead + exact + tail;
  }
  return source;
}
function translateTree() {
  const root = roots();
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || !node.nodeValue.trim()) continue;
    const cached = textCache.get(node);
    const source = cached && node.nodeValue === cached.output ? cached.source : node.nodeValue;
    const output = translated(source);
    if (node.nodeValue !== output) node.nodeValue = output;
    textCache.set(node,{source,output});
  }
  const elements = root.querySelectorAll('input,textarea,button,[title],[aria-label]');
  for (const element of elements) {
    for (const attr of ['placeholder','title','aria-label']) {
      if (!element.hasAttribute(attr)) continue;
      const current = element.getAttribute(attr);
      const old = attrCache.get(element) || {};
      const source = Object.prototype.hasOwnProperty.call(old,attr) && current === old[attr+'Output'] ? old[attr] : current;
      const output = translated(source);
      if (current !== output) element.setAttribute(attr,output);
      old[attr] = source;
      old[attr+'Output'] = output;
      attrCache.set(element,old);
    }
  }
  document.documentElement.lang = locale;
}

function applyLocale(next) {
  if (!LANGUAGE_NAMES[next]) return false;
  locale = next;
  try { localStorage.setItem(LOCALE_KEY,next); } catch {}
  translateTree();
  const select = document.getElementById('galRushLocale');
  if (select) select.value = locale;
  document.dispatchEvent(new CustomEvent('galrush:locale-changed',{detail:{locale}}));
  return true;
}
function ensureLocaleSetting() {
  const content = document.getElementById('grxContent');
  if (!content) return;
  let row = content.querySelector('#galRushLocaleRow');
  let select = row && row.querySelector('#galRushLocale');
  if (!row) {
    const hero = content.querySelector('.club-settings-hero');
    if (!hero) return;
    row = document.createElement('div');
    row.id = 'galRushLocaleRow';
    row.className = 'setting select-setting';
    row.innerHTML = '<span class="setting-copy"><b>Язык интерфейса</b><small>Выбери язык интерфейса.</small></span><select id="galRushLocale" class="select" aria-label="Язык интерфейса"></select>';
    hero.insertAdjacentElement('afterend', row);
    select = row.querySelector('#galRushLocale');
  }
  if (!select) return;
  if (select.options.length !== Object.keys(LANGUAGE_NAMES).length) {
    select.replaceChildren();
    for (const [code,name] of Object.entries(LANGUAGE_NAMES)) {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = name;
      select.appendChild(option);
    }
  }
  select.value = locale;
  if (select.dataset.gr36Bound !== '1') {
    select.dataset.gr36Bound = '1';
    select.addEventListener('change', () => applyLocale(select.value));
  }
}
function notify(message) {
  let toast = document.getElementById('gr36Toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'gr36Toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(notify.timer);
  notify.timer = setTimeout(()=>toast.classList.remove('show'),2300);
}
function openReplayHistory() {
  const api = window.GALRUSH_COMPETITIVE;
  if (api && typeof api.open === 'function') {
    api.open('replays');
    return true;
  }
  notify('Повторы пока недоступны. Заверши первую партию.');
  return false;
}
function ensureHomeReplayLink() {
  const home = document.querySelector('#grV2 .gr29-home');
  const progress = home && home.querySelector('.gr29-progress');
  if (!progress || home.querySelector('[data-gr36-replays]')) return;
  const link = document.createElement('button');
  link.type = 'button';
  link.className = 'gr36-replay-link';
  link.dataset.gr36Replays = '1';
  link.innerHTML = '<span aria-hidden="true">↻</span><span>Повторы партий</span><i>›</i>';
  link.addEventListener('click', event => { event.preventDefault(); openReplayHistory(); });
  progress.insertAdjacentElement('afterend',link);
}
function ensureHintButton() {
  const root = document.querySelector('#grV2');
  if (!root || document.getElementById('gr36Hint')) return;
  const button = document.createElement('button');
  button.id = 'gr36Hint';
  button.type = 'button';
  button.innerHTML = '<span aria-hidden="true">✦</span><span>Подсказка</span>';
  button.addEventListener('click',()=>{
    const hint = window.GALRUSH_V2_API?.getHint?.();
    if (!hint) { notify('Подсказка пока недоступна. Сделай ход, когда она появится.'); return; }
    notify('Лучший шаг: '+String(hint.coordinate || (hint.x+1)+', '+(hint.y+1)));
  });
  document.body.appendChild(button);
  const visibility = new MutationObserver(()=>{
    button.classList.toggle('visible',root.classList.contains('match'));
  });
  visibility.observe(root,{attributes:true,attributeFilter:['class']});
  button.classList.toggle('visible',root.classList.contains('match'));
}
function startQuoridorMode(mode,difficulty) {
  const root = document.getElementById('grV2');
  const screen = root && root.querySelector('#g2-screen');
  const modal = root && root.querySelector('#g2-modal');
  const v2 = window.GALRUSH_V2_API;
  if (!root || !screen || !modal || !v2) {
    console.error('GAL RUSH 3.6.1: Quoridor V2 runtime is not ready.');
    return false;
  }
  const action = mode === 'ai' ? 'new' : mode === 'local' ? 'local' : mode === 'practice' ? 'infinite' : null;
  const engineMode = mode === 'ai' ? 'cpu' : mode === 'local' ? 'local' : 'infinite';
  if (!action) return false;
  const launcher = screen.querySelector('[data-act="'+action+'"]');
  if (!launcher) {
    console.error('GAL RUSH 3.6.1: mode launcher not found:',action);
    return false;
  }
  startingQuoridorV2Match = true;
  try {
    launcher.click();
    const setup = modal.querySelector('[data-start="'+engineMode+'"]');
    if (!modal.classList.contains('open') || !setup) {
      console.error('GAL RUSH 3.6.1: Quoridor setup dialog did not open.');
      return false;
    }
    const difficultySelect = modal.querySelector('#g2-difficulty');
    if (difficultySelect && (mode === 'ai' || mode === 'practice')) {
      difficultySelect.value = ['easy','normal','hard','expert'].includes(difficulty) ? difficulty : 'normal';
    }
    setup.click();
  } finally {
    startingQuoridorV2Match = false;
  }
  const state = v2.getState();
  const started = state?.status === 'playing' &&
    (mode === 'local' ? state.mode === 'local' : state.mode === 'cpu') &&
    (mode !== 'practice' || state.infiniteWalls === true);
  if (!started || !root.classList.contains('match')) {
    console.error('GAL RUSH 3.6.1: match did not enter the Quoridor V2 playing state.',state);
    return false;
  }
  return true;
}
function closeModePicker() {
  const modal = document.getElementById('gr36ModeModal');
  if (modal) modal.remove();
}
function openModePicker() {
  closeModePicker();
  const modal = document.createElement('div');
  modal.id = 'gr36ModeModal';
  modal.className = 'gr36-modal';
  modal.innerHTML =
    '<section class="gr36-mode-panel" role="dialog" aria-modal="true" aria-labelledby="gr36ModeTitle">'+
      '<header><div><small>GAL RUSH · GAME MODES</small><h2 id="gr36ModeTitle">Выбери режим</h2><p>Все доступные режимы работают без регистрации.</p></div><button type="button" class="gr36-close" data-gr36-close aria-label="Закрыть">×</button></header>'+
      '<label class="gr36-difficulty"><span>Сложность ИИ</span><select id="gr36Difficulty"><option value="easy">Лёгкая</option><option value="normal" selected>Средняя</option><option value="hard">Сложная</option><option value="expert">Эксперт</option></select></label>'+
      '<div class="gr36-mode-list">'+
        '<button type="button" class="gr36-mode-card primary" data-gr36-start="ai"><span class="gr36-mode-icon">♟</span><span><b>Против компьютера</b><small>Классическая партия против ИИ · 4 уровня сложности</small></span><i>›</i></button>'+
        '<button type="button" class="gr36-mode-card" data-gr36-start="local"><span class="gr36-mode-icon">♙</span><span><b>Два игрока рядом</b><small>Передавайте устройство по очереди · офлайн</small></span><i>›</i></button>'+
        '<button type="button" class="gr36-mode-card" data-gr36-start="practice"><span class="gr36-mode-icon">∞</span><span><b>Свободная тренировка</b><small>Без ограничения количества барьеров · без рейтинга</small></span><i>›</i></button>'+
      '</div>'+
      '<div class="gr36-coming"><small>В РАЗРАБОТКЕ</small><span><b>Corner Mode</b><em>Маршрут от угла к углу</em></span><span><b>Center Mode</b><em>Захвати центральную клетку</em></span></div>'+
      '<footer><button type="button" data-gr36-replays>Повторы прошлых партий</button><span>Подбор случайного соперника и турниры появятся после серверной проверки.</span></footer>'+
    '</section>';
  document.body.appendChild(modal);
  modal.addEventListener('click',event=>{
    if (event.target === modal || event.target.closest('[data-gr36-close]')) { closeModePicker(); return; }
    const card = event.target.closest('[data-gr36-start]');
    if (card) {
      const mode = card.dataset.gr36Start;
      const difficulty = document.getElementById('gr36Difficulty')?.value || 'normal';
      const started = startQuoridorMode(mode,difficulty);
      if (started) closeModePicker();
      else notify('Не удалось запустить партию. Перезагрузи игру и попробуй ещё раз.');
      return;
    }
    if (event.target.closest('[data-gr36-replays]')) { closeModePicker(); openReplayHistory(); }
  });
  applyLocale(locale);
}
function interceptModeLaunches() {
  document.addEventListener('click',event=>{
    const button = event.target.closest('#grV2 [data-act="new"],#grV2 [data-act="local"],#grV2 [data-act="infinite"]');
    if (!button || startingQuoridorV2Match) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    openModePicker();
  },true);
}
const css = [
'#grV2 .g2-nav,#grV2 #g2-nav{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;grid-template-rows:56px!important;grid-auto-flow:column!important;grid-auto-columns:minmax(0,1fr)!important;flex-wrap:nowrap!important;align-items:stretch!important;gap:4px!important;overflow:hidden!important;box-sizing:border-box!important}',
'#grV2 .g2-nav button,#grV2 #g2-nav button{grid-row:1!important;min-width:0!important;max-width:none!important;width:100%!important;min-height:48px!important;height:48px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;padding:3px 1px!important;margin:0!important;border-radius:12px!important;font-size:clamp(8px,2.4vw,10px)!important;white-space:nowrap!important;line-height:1.05!important}',
'#grV2 .g2-nav button span,#grV2 #g2-nav button span{font-size:clamp(8px,2.4vw,10px)!important;line-height:1.05!important;white-space:nowrap!important}',
'#grV2 .g2-nav button svg,#grV2 #g2-nav button svg{width:17px!important;height:17px!important;flex:none!important}',
'#grV2 .g2-app{padding-bottom:calc(76px + env(safe-area-inset-bottom))!important}',
'#grV2 .g2-screen,#grV2 #g2-screen{padding-bottom:calc(76px + env(safe-area-inset-bottom))!important;min-height:0!important}',
'#grV2 .g2-nav{position:fixed!important;left:12px!important;right:12px!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;width:auto!important;max-width:760px!important;margin-left:auto!important;margin-right:auto!important;z-index:2147482000!important;border-radius:17px!important;padding:5px!important;background:rgba(255,255,255,.97)!important;box-shadow:0 7px 22px rgba(27,54,94,.12)!important;backdrop-filter:blur(16px)!important}',
'#grV2 .g2-top{height:52px!important;gap:5px!important}',
'#grV2 .gr29-brand{gap:2px!important}',
'#grV2 .gr29-brand-mark{width:24px!important;height:23px!important;font-size:14px!important}',
'#grV2 .gr29-brand b{font-size:17px!important}',
'#grV2 .gr29-brand small{font-size:6px!important;letter-spacing:1px!important}',
'#grV2 .gr29-status{padding:3px 6px!important;margin-top:1px!important;font-size:6px!important}',
'#grV2 .gr29-home{gap:8px!important;padding:1px 0 12px!important}',
'#grV2 .gr29-live{display:none!important}',
'#grV2 .gr29-greeting{align-items:center!important;padding:2px 2px 0!important}',
'#grV2 .gr29-greeting h2{font-size:20px!important;line-height:1.08!important;letter-spacing:-.45px!important}',
'#grV2 .gr29-greeting p{font-size:9px!important;margin-top:3px!important}',
'#grV2 .gr29-greeting small{font-size:7px!important;letter-spacing:1px!important}',
'#grV2 .gr29-progress{grid-template-columns:32px minmax(0,1fr) auto!important;gap:8px!important;min-height:62px!important;padding:9px 10px!important;border-radius:15px!important;box-shadow:0 4px 12px rgba(31,67,118,.045)!important}',
'#grV2 .gr29-check{width:29px!important;height:29px!important;font-size:16px!important;border-radius:9px!important}',
'#grV2 .gr29-progress-copy b{font-size:10px!important}',
'#grV2 .gr29-progress-copy small{font-size:8px!important;margin-top:2px!important}',
'#grV2 .gr29-progress-track{height:5px!important;margin-top:5px!important}',
'#grV2 .gr29-progress-state{font-size:7px!important}',
'#grV2 .gr36-replay-link{display:flex!important;align-items:center!important;gap:8px!important;width:100%!important;min-height:34px!important;margin:0!important;padding:5px 10px!important;border:1px solid #e1eaf5!important;border-radius:11px!important;background:rgba(255,255,255,.92)!important;color:#47617f!important;font:800 9px/1.2 system-ui!important;box-shadow:0 3px 9px rgba(31,67,118,.035)!important}',
'#grV2 .gr36-replay-link span:first-child{display:grid!important;place-items:center!important;width:22px!important;height:22px!important;border-radius:7px!important;background:#edf3ff!important;color:#2869e8!important;font-size:13px!important}',
'#grV2 .gr36-replay-link span:nth-child(2){flex:1!important;text-align:left!important}',
'#grV2 .gr36-replay-link i{font-style:normal!important;color:#8da0b8!important;font-size:15px!important}',
'#grV2 .gr29-fast{min-height:68px!important;padding:10px 12px!important;gap:9px!important;border-radius:16px!important;box-shadow:0 7px 15px rgba(29,99,237,.15)!important}',
'#grV2 .gr29-fast-ico{width:34px!important;height:34px!important;border-radius:11px!important;font-size:19px!important}',
'#grV2 .gr29-fast-copy b{font-size:13px!important}',
'#grV2 .gr29-fast-copy small{font-size:8px!important;margin-top:2px!important}',
'#grV2 .gr29-arrow{font-size:18px!important}',
'#grV2 .gr29-tiles{gap:8px!important}',
'#grV2 .gr29-tile{min-height:89px!important;padding:9px!important;gap:6px!important;border-radius:15px!important;box-shadow:0 5px 13px rgba(35,91,178,.1)!important}',
'#grV2 .gr29-tile-ico{width:30px!important;height:30px!important;border-radius:9px!important;font-size:16px!important}',
'#grV2 .gr29-tile b{font-size:10px!important}',
'#grV2 .gr29-tile small{font-size:8px!important;margin-top:2px!important}',
'#grV2 .gr29-tile-foot{font-size:6px!important;letter-spacing:.8px!important}',
'#grV2 .gr29-label{margin:2px 2px -1px!important;font-size:7px!important;letter-spacing:1px!important}',
'#grV2 .gr29-links{gap:6px!important}',
'#grV2 .gr29-link{min-height:46px!important;padding:7px 9px!important;gap:8px!important;border-radius:13px!important;box-shadow:0 3px 9px rgba(31,67,118,.035)!important}',
'#grV2 .gr29-link-ico{width:29px!important;height:29px!important;border-radius:9px!important;font-size:14px!important}',
'#grV2 .gr29-link-copy b{font-size:9px!important}',
'#grV2 .gr29-link-copy small{font-size:7px!important;margin-top:2px!important}',
'#grV2 .gr29-faq,#grV2 .gr29-coming{padding:9px 10px!important;border-radius:13px!important}',
'#grV2 .gr29-faq b{font-size:9px!important}',
'#grV2 .gr29-faq p,#grV2 .gr29-coming-list span{font-size:8px!important}',
'#grV2 .gr29-coming-head{font-size:7px!important}',
'#grV2 .gr29-footer{font-size:7px!important}',
'#gr36Toast{position:fixed;left:50%;bottom:calc(75px + env(safe-area-inset-bottom));z-index:2147483646;max-width:calc(100vw - 32px);padding:10px 13px;border:1px solid #dfe8f3;border-radius:12px;background:#fff;color:#203650;box-shadow:0 12px 28px #10274622;font:800 11px/1.35 system-ui;opacity:0;transform:translate(-50%,10px);pointer-events:none;transition:opacity .18s ease,transform .18s ease}',
'#gr36Toast.show{opacity:1;transform:translate(-50%,0)}',
'#gr36Hint{position:fixed;right:12px;bottom:calc(75px + env(safe-area-inset-bottom));z-index:2147481900;display:none;align-items:center;gap:6px;min-height:34px;padding:0 11px;border:1px solid #cfe0ff;border-radius:999px;background:#fff;color:#205ecb;box-shadow:0 6px 18px #204a8a22;font:800 10px system-ui}',
'#gr36Hint.visible{display:inline-flex}',
'#gr36ModeModal{position:fixed;inset:0;z-index:2147483644;display:grid;place-items:center;padding:16px;background:rgba(13,28,49,.46);backdrop-filter:blur(10px)}',
'#gr36ModeModal .gr36-mode-panel{width:min(100%,430px);max-height:min(760px,92dvh);overflow:auto;border:1px solid #e1e9f4;border-radius:22px;background:#f7f9fd;box-shadow:0 28px 80px #10274644;animation:gr36In .22s ease both}',
'#gr36ModeModal header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:17px 17px 10px;background:#fff;border-bottom:1px solid #e5ecf5}',
'#gr36ModeModal header small{font-size:8px;font-weight:900;letter-spacing:1.1px;color:#7f91a9}',
'#gr36ModeModal header h2{margin:5px 0 0;color:#1c314b;font-size:20px;letter-spacing:-.4px}',
'#gr36ModeModal header p{margin:4px 0 0;color:#7e8da3;font-size:10px}',
'#gr36ModeModal .gr36-close{width:32px;height:32px;border:0;border-radius:10px;background:#f0f4fa;color:#62748b;font-size:20px}',
'#gr36ModeModal .gr36-difficulty{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 14px;padding:10px 11px;border:1px solid #e3eaf4;border-radius:13px;background:#fff;color:#4f647f;font-size:10px;font-weight:800}',
'#gr36ModeModal .gr36-difficulty select{max-width:145px;border:1px solid #dfe8f3;border-radius:9px;padding:7px 8px;background:#f7f9fc;color:#243b58;font:inherit}',
'#gr36ModeModal .gr36-mode-list{display:grid;gap:8px;padding:0 14px}',
'#gr36ModeModal .gr36-mode-card{display:flex;align-items:center;gap:10px;min-height:62px;padding:10px;border:1px solid #e1e9f4;border-radius:15px;background:#fff;color:#203650;text-align:left}',
'#gr36ModeModal .gr36-mode-card.primary{border-color:#d4e3ff;background:linear-gradient(110deg,#edf4ff,#fff)}',
'#gr36ModeModal .gr36-mode-icon{width:36px;height:36px;display:grid;place-items:center;flex:none;border-radius:11px;background:#eaf1ff;color:#2869e8;font-size:18px}',
'#gr36ModeModal .gr36-mode-card span:nth-child(2){flex:1;min-width:0}',
'#gr36ModeModal .gr36-mode-card b{display:block;color:#203650;font-size:11px}',
'#gr36ModeModal .gr36-mode-card small{display:block;margin-top:3px;color:#7e8fa6;font-size:9px;line-height:1.3}',
'#gr36ModeModal .gr36-mode-card i{font-style:normal;color:#98a8bb;font-size:18px}',
'#gr36ModeModal .gr36-coming{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 14px;padding:10px;border:1px dashed #dbe4f0;border-radius:14px;background:#f4f7fb}',
'#gr36ModeModal .gr36-coming>small{grid-column:1/-1;color:#8b9bb0;font-size:7px;font-weight:950;letter-spacing:1px}',
'#gr36ModeModal .gr36-coming span{display:flex;flex-direction:column;gap:3px;padding:8px;border:1px solid #e5ecf5;border-radius:10px;background:#fff;color:#7689a1}',
'#gr36ModeModal .gr36-coming b{font-size:9px;color:#526781}',
'#gr36ModeModal .gr36-coming em{font-size:8px;font-style:normal}',
'#gr36ModeModal footer{display:grid;gap:7px;padding:10px 14px 14px}',
'#gr36ModeModal footer button{justify-self:start;border:0;background:transparent;color:#2869e8;font-size:9px;font-weight:850}',
'#gr36ModeModal footer span{color:#8a98ab;font-size:8px;line-height:1.4}',
'@keyframes gr36In{from{opacity:0;transform:translateY(8px) scale(.99)}to{opacity:1;transform:translateY(0) scale(1)}}',
'@media(max-width:390px){#grV2 .g2-nav button span{font-size:7px!important}#grV2 .gr29-fast{min-height:64px!important}#gr36ModeModal{padding:9px}#gr36ModeModal .gr36-mode-panel{border-radius:18px}}',
'@media(prefers-reduced-motion:reduce){#gr36ModeModal *,#gr36ModeModal *:before,#gr36ModeModal *:after{animation:none!important;transition:none!important}}'
].join('\n');

function boot() {
  const style = document.createElement('style');
  style.id = 'gal-rush-global-360-style';
  style.textContent = css;
  document.head.appendChild(style);
  ensureHintButton();
  interceptModeLaunches();
  document.addEventListener('click', event => {
    const settingsTab = event.target.closest('#grxHub [data-tab="settings"]');
    if (settingsTab) setTimeout(() => { ensureLocaleSetting(); translateTree(); }, 0);
  }, true);
  document.addEventListener('galrush:club-open', () => {
    requestAnimationFrame(() => { ensureLocaleSetting(); translateTree(); });
  });
  const observer = new MutationObserver(()=>{
    if (translateFrame) return;
    translateFrame = requestAnimationFrame(()=>{
      translateFrame = 0;
      ensureLocaleSetting();
      ensureHomeReplayLink();
      ensureHintButton();
      translateTree();
    });
  });
  observer.observe(document.body,{childList:true,subtree:true,characterData:true});
  ensureLocaleSetting();
  ensureHomeReplayLink();
  translateTree();
  window.GALRUSH_GLOBAL_360 = {
    version:'3.6.0',
    getLocale:()=>locale,
    setLocale:applyLocale,
    languages:Object.keys(LANGUAGE_NAMES),
    openModes:openModePicker,
    openReplays:openReplayHistory,
    refresh:()=>{ensureLocaleSetting();ensureHomeReplayLink();translateTree();}
  };
  window.GALRUSH_RELEASE = Object.assign({},window.GALRUSH_RELEASE||{},{
    version:'3.6.1',
    features:[...(window.GALRUSH_RELEASE?.features||[]),'compact-mobile-navigation','12-interface-locales','mode-picker','four-level-ai-selector','quoridor-v2-match-launch','v2-tactical-hints','replay-shortcut']
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();
})();