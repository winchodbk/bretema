# Brétema: documento de diseño

JRPG por turnos en la Gallaecia de hacia el 44 d.C. La leyenda del desembarco del Apóstol es el fondo; el juego cuenta quién hizo posibles los "milagros".

**Estado:** la historia es jugable de principio a fin, del prólogo al regreso a la aldea. Desde el título, *Elegir capítulo* entra en cualquiera de los ocho capítulos sin tocar la partida guardada. Los valores de `src/data/` mandan sobre este documento si difieren.

## 1. Premisa

- **Historia oficial:** dos discípulos desembarcan en Iria con el cuerpo del Apóstol, piden ayuda a la Reina Lupa, superan sus pruebas y lo entierran en el Bosque Libredón.
- **Historia real:** Lupa es el recipiente de un ente parasitario del *Alén*. Un grupo secreto va un paso por delante de la comitiva y desmonta sus trampas. Nadie sabrá sus nombres.
- **Tono:** sobrio, húmedo, melancólico, terrenal. Castros, niebla, pizarra, bronce, hierro, antorchas, lluvia fina. Sin iglesias, cruceiros ni fantasía brillante. El lugar es *Iria*: "Flavia" es posterior.

### Dirección
**Estética clásica, a lo *Final Fantasy VI*, con algunas mecánicas modernas.** Pocos sistemas, pero trabajados. El mundo sale del folclore gallego.

| Referencia | Qué tomamos | Estado |
|---|---|---|
| *Clair Obscur: Expedition 33* | Parar y esquivar a tiempo | Hecho |
| *Final Fantasy VIII* | Ataque especial con poca vida | Hecho |
| *The Legend of Dragoon* | Golpes a ritmo, con un dibujo propio; pocas cosas y pulidas | Hecho en los especiales |
| *Persona 5 Royal*, *Metaphor: ReFantazio* | Que acertar una debilidad importe, **sin turnos extra**, que rompen el juego | Hecho: descolocar |
| *Dragon Quest XI* | Especiales combinados entre dos personajes; hablar con el grupo al descansar | Propuesta |

## 2. Estructura

### Acto I: *A sombra da barca*
Vida en la aldea, llegada de la barca, revelación del *Alén*. Rescate de Sabela (Caturo), encuentro con Xabarín y primer sello bajo el puente (O Que Sostén).

- Romper el sello deja el puente **agrietado**. Caerá en el Acto II bajo los romanos: el primer "milagro" es consecuencia del grupo.
- Cernu cree que el sello es *de* Lupa. Pista que no encaja: es más antiguo que ella y sus marcas miran hacia dentro.

### Acto II: *As trampas de Lupa*
Se une Pincheroto. Infiltración entre las patrullas romanas y caída del puente. Pico Sacro: la sierpe y el vínculo de los toros. Muere Cernu, se une Artai. Derrota de Lupa en el castro Lupario: solo era una marioneta asustada.

**El giro:** los sellos no eran de Lupa. Encerraban al ente, y el grupo rompió el del puente. Cernu cierra el del Pico desde el otro lado, y eso le cuesta la vida. Lupa pidió que sus muertos no se fueran; algo dijo que sí.

### Acto III: *O que non contan os libros*
Lupa, redimida, se convierte. La grieta real se abre bajo el Libredón. Mientras arriba se celebra el entierro, el grupo desciende al *Alén* y vence al ente. Regresa al amanecer, anónimo. La última pregunta es la primera del juego: «¿Y la red?».

## 3. Reglas de combate

- **Cola visible por velocidad.** Cada acción cuesta `100 / VEL`.
- **Físico:** `ATQ × potencia − DEF / 2`. **Mágico:** `MAG × potencia − MAG objetivo / 2`. Mínimo 1, variación ±10 %.
- **Elementos:** Agua, Fuego, Tierra, Trueno, Sagrado, Oscuro. Debilidad ×1,5; resistencia ×0,5.
- **Descolocar:** golpear una debilidad retrasa el próximo turno del enemigo (un 35 % de su espera; un 20 % si es jefe), **una vez por turno suyo**. Se ve en la cola. No da turnos extra.
- **Crítico:** ×1,5, solo en golpes físicos. 5 % (Eira, 20 %).
- **Defender:** mitad de daño hasta el próximo turno propio.

### Defensa a tiempo
Inspirada en *Clair Obscur: Expedition 33*. Los ataques enemigos se ven llegar y se responde a cada golpe. **La señal es un trisquel:** tres ganchos que se enroscan sobre quien va a recibir y se cierran en el impacto. Contra todo el grupo hay uno solo, en el centro.

| Respuesta | Tecla | Margen antes del impacto | Efecto |
|---|---|---|---|
| Parar | Enter / clic | 0,12 s | Sin daño y +2 MP |
| Esquivar | Esc / clic derecho | 0,24 s | Sin daño |
| Aguantar | cualquiera | 0,24 s | Mitad de daño |

- **La señal solo se ve entera contra el Urco**, donde se aprende: cambia de color y los márgenes son mayores (0,16 y 0,30 s). Después se deshace 0,32 s antes del impacto. El final se lee en el gesto del enemigo y en un soplo que empieza **siempre 0,45 s antes** del golpe.

- **Los enemigos pequeños cambian el ritmo.** Cada ataque tiene varias versiones: más lenta, con dos golpes o con un **amago**, un gesto que no llega a golpear. Picar en el amago gasta la reacción.
- **Cuanto mejor se para, más varían.** Cada ataque parado entero abre versiones más difíciles; con tres seguidos deja de salir la sencilla. Un fallo lo reinicia. El Urco, donde se aprende, no varía.
- **Contragolpe:** parar todos los golpes de un ataque responde con ×1,5 físico, usando el mayor entre ATQ y MAG. Esquivar uno lo impide.
- **Ataques dobles** (Derrube): cada golpe lleva su parte del daño.
- **La Crecida no se para ni se esquiva:** solo se aguanta, y a la vez por todo el grupo. Así el relevo sigue contando.
- Se perdonan 0,05 s tras el impacto. Pulsar antes de tiempo pierde ese golpe, así que machacar la tecla no sirve.
- Si alguien cubre, es quien para. En la pelea perdida contra el Urco se puede parar, pero no responder.
- Es una ventaja, no una obligación: el equilibrio base se calcula sin parar nada.

### Experiencia y niveles
- **Cada personaje tiene su experiencia y sus técnicas.** Todos cobran la cantidad entera, también la reserva y los caídos: nadie se queda atrás.
- Para el nivel *n* hacen falta `10 · n · (n − 1)` puntos en total: 20, 60, 120, 200, 300…
- Cuatro técnicas propias por personaje, aprendidas por nivel. Sin tiendas de hechizos ni puntos que repartir.
- Quien se une trae su nivel de partida, y nunca entra por debajo del último del grupo. Al ganar se ve la barra, la subida y lo aprendido. En el mapa, **Esc** abre la ficha del grupo, con lo que falta por aprender y a qué nivel.
- No hay encuentros al azar: los enemigos se ven y las peleas opcionales avisan antes.

### Ataques especiales
- Se cargan cuando **un golpe deja al personaje con un tercio de los HP o menos**. Aparecen los primeros en el menú mientras siga así.
- Se usan una vez por carga. Para otra hay que recuperarse y volver a caer: curarse o arriesgar es la decisión.
- **A ritmo:** aparece una losa grabada, como un petroglifo. Las marcas corren por la ranura y hay que pulsar Enter cuando caen en la cazoleta (±0,085 s). Cada personaje tiene la suya: ola, landra, aliento, colmillo, tajo, hoja y chispa. Sin acertar ninguno pega la mitad; acertarlos todos da un 20 % más. Precipitarse pierde ese golpe.

| Personaje | Especial | Ritmo | Efecto |
|---|---|---|---|
| Breixo | Nove ondas | 5, acelerando | Sagrado ×3 |
| Cernu | Carballo fendido | 3 lentos | Trueno ×2,6 a todos |
| Sabela | Alento compartido | 3 respiraciones | Cura ×2,4 a todo el grupo |
| Xabarín | Porco bravo | 2 lentos y 1 rápido | Golpe ×3,4 |
| Eira | Cen cortes | 8 muy seguidos | Golpe ×3,2 |
| Pincheroto | A fraga enteira | 3 llamadas | Tierra ×2,6 a todos |
| Artai | Choiva de estrelas | 6 a destiempo | Trueno ×2,7 a todos |

### Relevo (4 en el campo + 2 en la reserva)
1. El jugador ordena la formación antes del combate.
2. Al caer un activo, el primer suplente en pie entra **en el turno que le tocaba al caído** y actúa en ese momento. El caído pasa a la reserva.
3. Si caen varios, se releva primero a quien antes le tocaba.
4. Si se levanta al caído antes de su turno, no hay relevo.
5. Un caído que se levanta en la reserva vuelve a estar disponible.
6. Si cae todo el campo y queda reserva, entra al instante.
7. Cambiar a mano gasta el turno. El que entra espera uno completo.
8. Derrota: nadie en pie, ni en el campo ni en la reserva.

### Estados
| Estado | Efecto | Duración |
|---|---|---|
| DEF+ | Sube la DEF un 30 % o un 50 % | 3 / 2 turnos |
| Cubierto | Los golpes individuales van a quien cubre, a la mitad | Hasta el turno de quien cubre |
| Provoca | Atrae los golpes individuales | 2 turnos |
| Veneno | Daño al inicio del turno: 50 % del ATQ de quien envenena | 3 turnos |
| Ciego | Los golpes físicos fallan el 50 % | 2 acciones |
| Desatado | El próximo hechizo hace el doble | Hasta gastarlo |

### Exploración y mazmorras
- **Quien se une llega espaciado**, con camino o mazmorra entre medias: Cernu, *mámoa*, Eira, *furna*, Sabela, *monte*, Xabarín, *puente y fraga*, Pincheroto, *Pico Sacro*, Artai.
- Cada lugar tiene una idea propia: antorchas en la mámoa, compuertas de marea en la furna, la Estadea que hay que evitar en el monte, la piedra que pide la verdad en el Pico, dos hilos que cortar en el castro y tres luces con dueño en el Alén.
- **Cofres** a la vista y **destellos** de un píxel, un instante cada pocos segundos, para quien mira despacio.
- Los enemigos rondan por el mapa y persiguen si ven al grupo. No reaparecen.

### Equipo
Un arma y una ropa por personaje. **Cada pieza cambia el dibujo**, en el mapa y en combate. No hay tiendas: todo se encuentra. Se cambia en la ficha (**Esc**), donde también se ordena el grupo.

| Pieza | Para | Efecto |
|---|---|---|
| Espada das mámoas | Breixo | ATQ +7, MAG +2 |
| Caxato de acivro | Cernu, Artai | ATQ +2, MAG +7 |
| Puñais de óso | Eira | ATQ +6 |
| Fouce de acibeche | Sabela | ATQ +2, MAG +6 |
| Sago azul | Breixo | DEF +2, HP +8 |
| Coroza de xuncos | Breixo, Cernu, Eira, Sabela, Artai | DEF +3 |
| Capelo de vixía | Breixo, Eira | DEF +4, VEL −1 |
| Liño da moura | Cernu, Eira, Sabela, Artai | DEF +1, MAG +2, MP +6 |
| Maza ferrada | Xabarín | ATQ +10 |
| Pelello de oso | Xabarín | DEF +4, HP +14 |
| Caravilla de buxo | Pincheroto | ATQ +2, MAG +8 |
| Manto de hedra | Pincheroto | DEF +3, MAG +2 |
| Fouce de lúa | Sabela | ATQ +3, MAG +10 |
| Cairos de serpe | Eira | ATQ +10, VEL +1 |
| Lóriga romana | Breixo, Eira | DEF +7, VEL −1 |
| Falcata de Decio | Breixo | ATQ +11, MAG +3 |
| Bastón de Cernu | Artai | ATQ +3, MAG +9 |
| Manto de Lupa | Breixo, Eira, Sabela, Artai | DEF +4, MAG +3, MP +8 |

## 4. Personajes

### Stats a nivel 1 (sin arma)
| Personaje | HP | MP | ATQ | DEF | MAG | VEL | Arma inicial |
|---|---|---|---|---|---|---|---|
| Breixo, guerrero | 62 | 16 | 14 | 11 | 10 | 10 | Espada corta de antenas (ATQ +4) |
| Cernu, druida | 48 | 30 | 7 | 8 | 15 | 8 | Bastón de tejo (ATQ +2, MAG +4) |
| Artai, joven mago | 42 | 28 | 6 | 6 | 13 | 11 | Vara de avellano (ATQ +1, MAG +3) |
| Sabela, meiga | 46 | 32 | 6 | 8 | 14 | 10 | Hoz de bronce (ATQ +2, MAG +3) |
| Xabarín, tanque | 88 | 8 | 16 | 15 | 4 | 6 | Maza de roble y hierro (ATQ +5) |
| Eira, pícara | 50 | 14 | 12 | 8 | 7 | 16 | Par de puñales (ATQ +3) |
| Pincheroto, invocador | 56 | 28 | 8 | 12 | 14 | 7 | Caravilla de carballo (ATQ +2, MAG +4) |

### Crecimiento por nivel
| Personaje | HP | MP | ATQ | DEF | MAG | VEL |
|---|---|---|---|---|---|---|
| Breixo | 8 | 2 | 1,8 | 1,4 | 1,3 | 0,5 |
| Cernu | 5 | 3 | 0,7 | 0,9 | 1,6 | 0,4 |
| Sabela | 5 | 3 | 0,7 | 1 | 1,8 | 0,5 |
| Xabarín | 12 | 1 | 2 | 1,9 | 0,4 | 0,3 |
| Eira | 6 | 2 | 1,6 | 1 | 0,8 | 0,8 |
| Pincheroto | 6 | 3 | 0,8 | 1,3 | 1,7 | 0,3 |
| Artai | 5 | 3 | 0,6 | 0,8 | 2,3 | 0,5 |

### Habilidades
Entre corchetes, el nivel en que se aprenden. Se unen a nivel: Breixo 1, Cernu 2, Eira 3, Sabela 4, Xabarín 6, Pincheroto 8, Artai 9.

| Personaje | Habilidad (MP) | Efecto |
|---|---|---|
| Breixo | Fío do Alén (4) [3] | Corte Sagrado ×1,4 |
| | Ferro aceso (4) [1] | Corte de Fuego ×1,4 |
| | Aguantar a liña (3) [5] | Cubre a un aliado |
| | Maré alta (8) [9] | Tajo Sagrado ×1,1 a todos |
| Cernu | Lóstrego (5) [1] | Trueno ×1,6 |
| | Lume vello (5) [4] | Fuego ×1,6 |
| | Casca de carballo (4) [3] | DEF +30 % a un aliado |
| | Treboada (9) [8] | Trueno ×1,2 a todos |
| Artai | Faísca (4) [1] | Trueno ×1,4 |
| | Labarada (7) [4] | Fuego ×1,1 a todos |
| | Alento desatado (6) [8] | Su próximo hechizo hace ×2; pierde un 10 % de HP |
| | Sarabia (8) [12] | Agua ×1,3 a todos |
| Sabela | Mans quentes (4) [1] | Cura MAG ×1,8 |
| | Luz mansa (5) [3] | Sagrado ×1,5 |
| | Auga limpa (3) [5] | Quita estados alterados |
| | Nana (9) [9] | Cura MAG ×1,1 a todo el grupo |
| Xabarín | Embestida (4) [4] | Golpe ×1,6 |
| | Bruar (2) [1] | Provoca |
| | Coiro duro (3) [6] | DEF propia +50 % |
| | Fozar (6) [9] | Golpe de Tierra ×1,1 a todos |
| Eira | Man lixeira (0) [1] | Roba un objeto |
| | Gume sucio (3) [3] | Golpe ×0,9 con veneno |
| | Area nos ollos (3) [5] | Ciega |
| | Dous fíos (5) [9] | Golpe ×1,8 |
| Pincheroto | O Cervo (8) [1] | Tierra ×1,5 a todos |
| | A Londra (6) [4] | Agua ×1,8 |
| | A Curuxa (7) [7] | Oscuro ×1,4 y ciega |
| | Raíces (8) [10] | DEF +30 % a todo el grupo |

### Pincheroto, el invocador
Tocón vivo de carballo: corteza, musgo, dos huecos por ojos y una caravilla por nariz. Es la criatura fantástica del grupo. Aunque su forma sea extraña, se le trata con seriedad: no es la mascota cómica.

- **Llamada.** La criatura golpea, se queda detrás de él y **repite a mitad de daño al empezar su siguiente turno**, sin gastar MP. Luego se va. La repetición no vuelve a cegar.
- Solo hay una criatura a la vez. Si Pincheroto cae o se retira antes, la repetición se pierde: conviene protegerlo.
- **Madera:** débil al Fuego; resiste Agua y Tierra. Es el único del grupo con afinidades.
- **Arma:** la propia nariz. Mejorar el arma es cambiarle la caravilla.
- **Se une en el Acto II.**
- **Origen:** es lo que queda de un carballo sagrado talado por orden de Lupa. Los animales que llama son los que vivían a su sombra, y el ente ya se los bebió: solo le queda el recuerdo.

**De Cernu a Artai:** Artai entra al nivel del último del grupo y hereda el bastón, no los hechizos: los suyos son otros. Crece más en MAG (+2,3 por nivel frente a +1,6) y aguanta menos.

## 5. Enemigos

**Tamaño:** los enemigos se dibujan a la escala del grupo. Solo son enormes los guardianes de los sellos (O Que Sostén y la Serpe) y O Que Bebe.

| Enemigo | HP | ATQ | DEF | MAG | VEL | Débil | Resiste |
|---|---|---|---|---|---|---|---|
| **O Que Sostén** | 760 | 63 | 18 | 52 | 11 | Trueno | Agua |
| **O Urco** (de vuelta) | 120 | 20 | 6 | 10 | 9 | Fuego | Agua |
| Lobo da néboa | 26 | 13 | 4 | 2 | 11 | Fuego | – |
| Afogado | 56 | 26 | 8 | 4 | 6 | Trueno | Agua |
| Trasno | 42 | 22 | 6 | 6 | 15 | Fuego | Tierra |
| Sombra baleira | 62 | 10 | 6 | 30 | 10 | Sagrado | Oscuro |
| Lavandeira | 92 | 12 | 8 | 34 | 8 | Fuego | Agua |
| Vixía de Lupa | 60 | 26 | 12 | 4 | 9 | Trueno | – |
| **Caturo** | 440 | 64 | 12 | 10 | 9 | Trueno | – |
| Estaca | 40 | 0 | 4 | 4 | 1 | Fuego | Agua |
| Tardo | 110 | 50 | 9 | 40 | 12 | Sagrado | Oscuro |
| **Xabarín** | 880 | 74 | 20 | 6 | 14 | Trueno | Tierra |
| Lexionario | 150 | 74 | 20 | 4 | 9 | Trueno | – |
| Sagitario | 115 | 72 | 10 | 4 | 14 | Fuego | – |
| **Decio, decurión** | 850 | 80 | 22 | 8 | 14 | Trueno | – |
| Cóbrega | 125 | 76 | 12 | 36 | 15 | Agua | Tierra |
| **Olláparo** | 900 | 100 | 18 | 6 | 11 | Oscuro | Tierra |
| **A Serpe do Pico** | 1350 | 72 | 24 | 44 | 12 | Agua | Fuego, Tierra |
| **Lupa** | 1300 | 82 | 20 | 60 | 17 | Sagrado | Oscuro |
| Fío | 150 | 0 | 10 | 4 | 1 | Sagrado, Fuego | Oscuro |
| Raigame | 270 | 110 | 18 | 62 | 11 | Fuego | Agua |
| Esquecido | 200 | 20 | 14 | 70 | 12 | Sagrado | Oscuro |
| **O Que Bebe** | 2300 | 92 | 24 | 60 | 15 | Sagrado | Oscuro, Agua |

En algunas peleas posteriores los enemigos del Acto I vuelven reforzados (`power` en `encounters.ts`).

- **Trasnos.** Rápidos y tramposos: los que más amagan.
- **Caturo, o Gardián do Salgadoiro.** Entregó a los muertos de su aldea para que Lupa respetase a los vivos. Drena a Sabela, atada a dos estacas débiles al Fuego, y se cura 18 HP por estaca. Al romper las dos, Sabela se suma al combate. *Enseña a elegir objetivo.*
- **Xabarín.** Lupa le hizo creer que la barca trajo la peste que mató a los suyos. Escarba un turno y embiste. Al 30 % de HP se le agrieta la máscara y se detiene: no se le mata. *Enseña a leer avisos.*
- **O Que Sostén.** Los obreros ahogados al levantar el puente, fundidos con el pilar del sello. Pancada, Derrube, Pancada y **Crecida**, que golpea a todo el grupo. Un turno antes el río se retira. Se le puede robar *Auga das nove ondas*, que levanta a un caído. *Enseña el relevo.*
- **Decio, decurión.** Pelea entre dos lexionarios y ordena la carga. Es el jefe más duro si no se para nada.
- **Olláparo.** Un ojo y ninguna malicia: «Nadie pasó. Yo lo vi». Resiste Tierra y es débil a lo Oscuro.
- **A Serpe do Pico.** Avisa antes del aliento. Al 40 % muda la piel y ataca más seguido.
- **Lupa.** Dos hilos le devuelven 40 HP cada uno; se pueden cortar. Al 12 % suelta el cuchillo.
- **O Que Bebe.** Al 50 % se abre y cambia de ataques. Débil a lo Sagrado.

### Equilibrio de los capítulos nuevos
Medido con `npx vite-node tools/tune.ts 40`: 40 combates por fila, sin parar nada, al nivel previsto. Con tan pocos combates, el margen es de varios puntos.

| Pelea | Nivel | Victorias | Turnos | Caídas |
|---|---|---|---|---|
| tardos | 6 | 100 % | 24 | 0,38 |
| brezal | 6 | 100 % | 22 | 1,00 |
| xabarin | 6 | 98 % | 30 | 1,27 |
| riada | 7 | 100 % | 26 | 0,03 |
| patrulla | 8 | 100 % | 18 | 1,20 |
| leva | 8 | 100 % | 21 | 1,43 |
| decurion | 9 | 90 % | 46 | 3,38 |
| cobras | 10 | 100 % | 26 | 1,73 |
| galeria | 10 | 100 % | 24 | 1,52 |
| ollaparo | 10 | 100 % | 33 | 1,48 |
| serpe | 11 | 100 % | 61 | 2,25 |
| garda | 12 | 100 % | 17 | 0,82 |
| ronda | 12 | 100 % | 12 | 0,00 |
| lupa | 13 | 98 % | 50 | 1,65 |
| raigames | 14 | 100 % | 19 | 0,97 |
| esquecidos | 14 | 100 % | 18 | 0,63 |
| ente | 15 | 98 % | 71 | 1,48 |

### Equilibrio de O Que Sostén
Medido con `npm run sim` (3.000 combates, IA sencilla que ni defiende ni roba):

| Grupo | Victorias | Relevos por combate |
|---|---|---|
| Eira en la reserva (por defecto) | 95 % | 0,76 |
| Cernu en la reserva | 97 % | 0,40 |
| Xabarín en la reserva | 95 % | 0,70 |
| Sabela en la reserva | 96 % | 0,78 |
| Cuatro, sin reserva | 49 % | – |
| Cinco, solo con Atacar | 0 % | 1,00 |
| Pincheroto en lugar de Cernu, Eira en la reserva | 95 % | 0,78 |
| Los seis (combate de prueba) | 100 % | 1,14 |

| Aciertos al parar (grupo por defecto) | Victorias | Turnos |
|---|---|---|
| 0 % | 95 % | 49 |
| 25 % | 99 % | 46 |
| 50 % | 100 % | 42 |
| 100 % | 100 % | 31 |

El jugador automático usa los especiales en cuanto puede, con un 60 % de aciertos. Sin reserva se ganaba el 4 % antes de que existieran y ahora el 49 %: el relevo sigue pesando, pero menos.

Con seis, este jefe se queda corto; los del Acto II están medidos contra el grupo completo.

## 6. Capítulos

### Prólogo: A sombra da barca

1. **La aldea.** Camala, tía de Breixo, lo manda a por la red y le da dos panes. Los vecinos dejan pistas sin explicarlas: los muertos ya no visitan los sueños y las ofrendas se vuelven polvo.
2. **La barca.** Al recoger la red entra una barca de piedra sin remos ni vela. Teodoro y Atanasio preguntan por una tumba; Medamo los manda a Lupa y ellos suben con el cuerpo en angarillas. Breixo lo ve sin intervenir.
3. **O Urco.** Al tocar la piedra, los perros aúllan y sale del mar el perro negro de la cadena, que viene a por alguien. Breixo le corta el paso. **Esta pelea no se puede ganar:** no tiene técnicas, sus golpes apenas hacen daño y, tras dos dentelladas que sirven para aprender a parar, la marea se lo lleva.
4. **Ahogado.** Cartel con su nombre y su muerte. En el Alén, los muertos le cuentan que algo los bebe tierra adentro y que el Urco, sin puerta a la que llevarlos, anda perdido. Un hombre con una red lo levanta; no se le ve la cara. **Nueve olas** lo devuelven a la orilla: a la novena se nace.
5. **La vuelta.** Breixo se levanta con *Ferro aceso* y una espiral en la palma. Mismo enemigo, ahora débil al Fuego. Al 15 % el Urco se para, le huele la mano y vuelve al mar.
6. **Cernu.** Lo ha visto ahogarse y volver. Regla del grupo: los discípulos no deben saberlo. Despedida de Camala y fin.

**Se recoge en el Acto III:** en el Alén está el hombre de la red, y esta vez Breixo le ve la cara. Al final, el Urco va delante de los muertos, sin cadena.

No se nombra a quien bebe a los muertos ni se insinúa que Lupa esté controlada.

Equilibrio de la vuelta (1.000 combates): 97 % de victorias usando la técnica sin parar nada, 100 % parando la mitad y 0 % solo con Atacar. Atacando y parando la mitad se gana el 89 %: se aprende una cosa o la otra. La primera pelea se pierde siempre, y hay un test que lo comprueba.

### O Salgadoiro
Dos noches después, ría arriba. El grupo se adelanta a la comitiva.

1. **Los afogados.** Muertos sin nadie dentro. Uno lleva el nudo de un vecino de Bamio. Después, la **mámoa**: antorchas, trasnos y la moura.
2. **Eira** está rodeada por tres vixías y mete a Breixo en la pelea. Lleva una chapa con la espiral del sello. Después, la **furna**: compuertas de marea y lavandeiras.
3. **Las salazones.** Fosas vacías, sal que no sala y vecinos atrancados. Caturo ata a Sabela a dos estacas que beben: entrega a los muertos para salvar a los vivos.
4. **El amanecer.** Caturo reescribe los nombres raspados del ara. Teodoro y Atanasio pasan con el cuerpo sin saber nada: «Alguien nos guarda».

Opcionales: una manada en la arena y tres afogados en un pío. La partida se guarda sola tras cada tramo de la historia y se retoma con *Continuar*.

Equilibrio (3.000 combates, sin parar nada salvo donde se indica):

| Combate | Victorias | Turnos |
|---|---|---|
| Tres vixías | 100 % | 16 |
| Caturo, rompiendo las estacas | 98 % | 26 |
| Caturo, parando el 40 % | 100 % | 24 |
| Caturo, sin tocar las estacas | 7 % | 25 |
| Caturo, solo con Atacar | 0 % | 23 |

### Del monte al Alén

| Capítulo | Qué ocurre | Cierre |
|---|---|---|
| **O monte** | Tardos, la Estadea dando vueltas al soto y Xabarín en el claro. Sus once muertos van en la fila | «Once velas siguen a un hombre, monte abajo» |
| **A ponte** | Noche junto al fuego, con una conversación por personaje. Bajo el arco, O Que Sostén | El puente queda agrietado y el carro cruza |
| **A fraga talada** | El carballo talado y Pincheroto. El campamento, Decio y la jaula abierta | El puente cae con la tropa encima: «el primer milagro» |
| **O Pico Sacro** | La pedra de abalar pide la verdad. Artai, el olláparo y la Serpe | Cernu cambia el nudo de mano y muere. Los toros despiertan mansos |
| **Castro Lupario** | Un castro que duerme de pie. Dos hilos que cortar y Lupa | Lupa explica los sellos y pacta el silencio |
| **Libredón e o Alén** | Mientras arriba cavan la tumba, el grupo baja. Tres luces, cada una de alguien, y Cernu aguantando la puerta | O Que Bebe cae y los nombres salen |
| **A aldea** | Regreso | «¿Y la red?» |

## 7. Folclore

Todo lo extraño sale de la tradición gallega, llevado a antes de los nombres cristianos. Regla: **ninguna criatura es mala porque sí**; el ente les ha quitado o torcido algo.

| Tradición | Uso previsto |
|---|---|
| Nove ondas (A Lanzada) | Hecho: devuelven a Breixo a la vida en el prólogo, son su especial y el objeto que levanta a los caídos |
| O Urco | Hecho: el perro negro que sale del mar y anuncia la muerte. Abre y cierra la historia |
| Afogados, Raíña Lupa, sierpe del Pico Sacro, toros bravos | Hecho |
| Santa Compaña | Hecho, sin cruz ni caldero: la *Estadea*, los muertos en fila con luces. No se vence: se evita |
| Mouros e mouras | Hecho: la moura de la mámoa y su liño. Pendiente: mercader extraña |
| Lavandeiras | Hecho: enemigo de la furna, que cura a los demás. Pendiente: evitar la pelea torciendo la ropa en su mismo sentido |
| Lobishome | Un vecino al que Lupa cobró la forma. Jefe opcional con dos finales |
| Trasnos e tardo | Hecho: trasnos en la mámoa, tardos en el monte |
| Olláparo | Hecho: jefe en el Pico Sacro, al que se engaña siendo «nadie» |
| Nubeiro | Trae las tormentas. Fija el elemento del combate mientras viva |
| Cidade asulagada | Aldea bajo una laguna cuyas campanas serán aquí cuernos. Lugar opcional |
| San Andrés de Teixido | «Vai de morto quen non foi de vivo»: lagartos y sapos que son almas. Camino opcional |
| Pedras de abalar | Hecho: la entrada del Pico se mueve si se le dice la verdad |
| Vákner | Bestia del camino a Fisterra. Jefe opcional del Acto III |

## 8. Dirección de arte

Pixel art estricto, al estilo de los 16 bits.

- **Rejilla de 320×180** para escenarios, interfaz, texto y efectos. **Las figuras van al doble de densidad**: ocupan lo mismo, con cuatro veces más píxeles, como en *Final Fantasy Resonance*. Por dentro se pinta a 640×360 y se amplía por un factor entero.
- **Paleta única** (`R` en `src/scenes/pixels.ts`), en rampas de sombra a luz. Nada usa colores fuera de ella.
- **Sin transparencias ni degradados suaves:** niebla, luz, sombras y fundidos van con trama.
- **Luz:** fría desde arriba a la izquierda; canto cálido a la derecha por la antorcha. Contorno oscuro.
- **Personajes:** unas tres cabezas de alto y unos 60 px propios (30 del escenario), con pliegues, correajes y seis tonos por material. La cara son los ojos: sin nariz ni boca. Cada uno tiene su peinado: cinta y pelo corto Breixo, trenza Eira, pano de liño Sabela, trenza en la sien Artai. Cada pieza se contornea con el tono más hondo de su color, no con negro. Una ficha por personaje (`LOOKS` en `src/scenes/people.ts`) se viste sobre un esqueleto común; las piezas se modelan con `sculpt.ts`. En combate hay siete poses y el arma está siempre en la mano; en el mapa cuelga del cinturón. Andan en ocho pasos y todo el grupo va en fila detrás de quien se maneja, reserva incluida. Tienen rampas propias (`H` en `pixels.ts`); los escenarios siguen con `R`.
- **Paisaje:** `src/scenes/nature.ts` reúne ruido, follaje, hierba, nubes y suelos, comunes a mapas y combates. Hay hojas, luciérnagas, polvo o chispas en el aire según el sitio, salpicaduras de lluvia, humo en las casas y charcos en los caminos.
- **Enemigos:** a la escala del grupo; las bestias, en `beasts.ts`. Solo son enormes los guardianes de los sellos y O Que Bebe.
- **Rótulos:** mayúsculas de inscripción romana con interpuntos (`src/ui/capitals.ts`).
- **El Alén** se ve con la misma escena reducida a los tonos del sello.
- **Letra propia de 5×7** en `src/ui/pixelfont.ts`. Un test avisa si un texto usa un carácter sin dibujar.

## 9. Sonido

Todo se sintetiza en el navegador (`src/audio/`), sin archivos. Empieza con la primera pulsación y **M** lo silencia.

- **Música:** siete piezas en 6/8, en modo dórico y sobre un bordón continuo: aldea, camino, cueva, Alén, alba, combate y jefe. Gaita, frauta, arpa, voces y cuerna se turnan la melodía en cada vuelta; arpa, bombo y pandeireta acompañan. Tras un combate, la del mapa sigue donde estaba.
- **Lugar:** lluvia, mar, río, viento, lumbre y gotas suben o bajan según dónde se esté. Bajo tierra todo suena con más eco, y los pasos cambian con el suelo.
- **Efectos:** uno por elemento y por gesto. Los que más se repiten varían un poco de tono. El aviso de golpe es siempre igual: se aprende de oído.

## 10. Código

TypeScript, Vite y Canvas 2D. El motor (`src/combat/`) no conoce el dibujo: devuelve una lista de eventos que la escena reproduce. Por eso se puede testear y simular.

| Ruta | Contenido |
|---|---|
| `src/data/` | Personajes, habilidades, objetos, enemigos, encuentros y diálogos |
| `src/combat/` | Cola, fórmulas, relevo, IA enemiga y jugador automático |
| `src/scenes/` | Título, combate, escenarios (`stage.ts`), sprites y efectos |
| `src/map/` | Exploración, guiones de cada capítulo (`act1.ts` a `act3.ts`), peleas de la historia (`fights.ts`) y dibujo de los mapas |
| `src/audio/` | Efectos, canciones y mezcla |
| `src/save.ts`, `src/data/progress.ts` | Guardado y experiencia |
| `src/ui/` | Menús, entrada y dibujo de interfaz |
| `tests/`, `tools/sim.ts`, `tools/tune.ts` | Tests, simulador y ajuste de los capítulos nuevos |

`npm run dev` para jugar, `npm test`, `npm run sim`, `npm run build`. Con `?seed=123` en la URL se repite la misma tirada de azar.

## 11. Siguientes pasos

1. Repaso completo con una persona a los mandos: hasta ahora la ha recorrido entera un jugador automático.
2. Escuchar la música y los efectos, que solo se han medido por volumen.
3. Nombre del protagonista a elegir (Breixo por defecto).
4. Especiales combinados entre dos personajes y más conversaciones al descansar.
5. Folclore opcional: lobishome, nubeiro, cidade asulagada, Teixido y Vákner.
