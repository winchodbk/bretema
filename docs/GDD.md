# Brétema: documento de diseño

JRPG por turnos en la Gallaecia de hacia el 44 d.C. La leyenda del desembarco del Apóstol es el fondo; el juego cuenta quién hizo posibles los "milagros".

**Estado:** la historia es jugable de principio a fin, del prólogo al campo de estrellas. Desde el título, *Repetir capítulo* deja revisitar los que ya se han acabado, sin tocar la partida guardada. Los valores de `src/data/` mandan sobre este documento si difieren.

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
Se une Pincheroto. Infiltración entre las patrullas romanas y caída del puente. Pico Sacro: la sierpe y el vínculo de los toros. Muere Cernu, lo entierran bajo un castaño y se une Artai. Derrota de Lupa en el castro Lupario: solo era una marioneta asustada.

**El giro:** los sellos no eran de Lupa. Encerraban al ente, y el grupo rompió el del puente. Cernu cierra el del Pico desde el otro lado, y eso le cuesta la vida. Lupa pidió que sus muertos no se fueran; algo dijo que sí.

### Acto III: *Onde se pon o sol*
Matar a lo que bebe no basta: los muertos seguirían sin tener por dónde salir. **Cernu cerró la puerta hace cuarenta años**, la noche en que murió su hija Navia, para que no cruzara. Quería cerrarla una noche y no supo abrirla. Los muertos que se quedaron fuera despertaron al ente.

El grupo tiene nueve días, lo que tarda el carro en dar un rodeo y lo que Cernu puede aguantar la cuerda. Va hasta donde se pone el sol y Artai devuelve al arco la media concha que Cernu escondía en el bastón. Lo cuenta Navia, que lleva cuarenta años en la cola y no está enfadada.

**El sacrificio, dicho claro:** en el Pico, Cernu no muere por azar. Vuelve a sujetar lo que él soltó. En el Alén se le perdona, y su hija sale delante de él.

### Acto IV: *O que non contan os libros*
Lupa, redimida, se convierte. La grieta real se abre bajo el Libredón. Mientras arriba se celebra el entierro, el grupo desciende al *Alén* y vence al ente. Regresa al amanecer, anónimo. Vuelven todos a la aldea: «¿Y la red?». Banquete, visita a la tumba de Cernu y despedida, cada uno por su camino.

**Epílogo.** Bosque de Libredón, hacia 820. El ermitaño Paio ve bajar siete luces y once pequeñas sobre una losa con siete rayas: *campus stellae*. «Los libros dirán que era por las estrellas. Algo de eso había.»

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
- **Cada personaje tiene su experiencia y sus técnicas.** Quien pelea cobra la cantidad entera, también si cae; la reserva, el 80 %. Cambiar de capítulo no toca el nivel de nadie, y «Repetir capítulo» entra con el nivel y el equipo que se tienen ahora.
- Para el nivel *n* hacen falta `10 · n · (n − 1)` puntos en total: 20, 60, 120, 200, 300…
- **Nivel máximo 30 en la historia y 50 en el postgame.** Peleando con quien sale al paso, sin repetir zonas, se llega a O Vákner hacia el 22, a Ara Solis hacia el 25 y se acaba hacia el 28. Un test lo comprueba. Los encargos y las mazmorras opcionales suman uno o dos niveles más.
- Lo que da cada combate se mide en partes de nivel (`gain` en `encounters.ts`), no por enemigo: así cada zona rinde lo previsto.
- Seis técnicas propias por personaje (cuatro Cernu), aprendidas por nivel hasta el 24, y dos más en el postgame, del 32 al 46. Sin tiendas de hechizos ni puntos que repartir.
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
- **Quien se une llega espaciado**, con camino o mazmorra entre medias: Cernu, *mámoa*, Eira, *gruta*, Sabela, *monte*, Xabarín, *puente y fraga*, Pincheroto, *Pico Sacro*, Artai, *aljibe*.
- Cada lugar tiene una idea propia: antorchas en la mámoa, compuertas de marea en la gruta, la Estadea que hay que evitar en el monte, la piedra que pide la verdad en el Pico, dos hilos que cortar en el castro, una bestia que sigue vuestro rastro en el monte del Vákner, almas que no se pueden pisar en Teixido, la luz del sol llevada con discos en Ara Solis y tres luces con dueño en el Alén.
- **Cofres** a la vista y **destellos** de un píxel, un instante cada pocos segundos, para quien mira despacio.
- **Plano** en la esquina, que se descubre andando y se guarda. Marca el puesto del Afiador, los cofres y las bocas. Quien da un encargo sale desde el principio, aunque no se haya llegado a él: exclamación dorada si está por pedir, interrogación azul si está en marcha; si queda fuera del recorte, en el borde, hacia su lado. Los mismos signos salen sobre su cabeza y en el mapa de Iria. **Tab** lo oculta.
- **Nadie choca con un muro invisible:** donde no se debe pasar, alguien del grupo o Aunia lo dice (`bars` en los guiones). A los discípulos no se les acerca nadie.
- Los enemigos rondan por el mapa y persiguen si ven al grupo. Reaparecen solo al volver a un sitio desde el mapa.

### Mapa de Iria
Se abre al terminar el primer capítulo, al pasar de una región a otra, y desde cualquier **milladoiro** (piedras amontonadas junto al camino). Lo no visitado queda bajo la niebla. Cada sitio dice si la historia sigue allí, qué encargo tiene y cuántos cofres quedan. Breixo va andando por los caminos; **Enter** salta el paseo. Tras bajar al Alén ya no se puede volver.

### Encargos
Uno por mazmorra, más las dos opcionales. Se hacen durante la historia o volviendo después. Ninguno es matar un número de bichos.

| Sitio | Encargo | Qué se hace | Premio |
|---|---|---|---|
| A mámoa | Tres cosas para el viaje | Encontrar el ajuar de una sombra | Cuenta |
| As Furnas | La otra punta | Retorcer la sábana hacia el mismo lado que la lavandeira | Retal |
| O monte | La última de la fila | Llevar una vela encendida antes de que se gaste | Vela |
| A fraga | Cuatro bellotas | Buscarlas a frío y caliente (hace falta Pincheroto) | Amuleto |
| O Pico Sacro | A Babilonia | Ayudar a una cóbrega vieja a mudar la piel. Jefe | Muda |
| O alxibe | La que no duerme | Vaciar la poza y recuperar un caballo de barro | Muñeco |
| Castro Lupario | Hora de levantarse | Decirle a cada vecino lo que lo despierta | Llave |
| O Vákner | Cuatro piedras | Saludar cuatro piedras en el orden de sus nombres | Cencerro |
| Teixido | La hierba de enamorar | Distinguir tres flores buenas entre seis | Ramo |
| Ara Solis | Las luces del buey | Apagar tres faroles falsos antes de que vuelvan a encenderlos | Farol sin buey |
| O Alén | Tres luces sueltas | Acorralar tres luces que huyen | Farol |
| **A cidade asulagada** (desde la fraga) | El cuerno de la laguna | Tres cuernos suben y bajan el agua de la aldea de Sabela. Jefe: Amaro | Cuerno |
| **O sétimo fillo** (desde el aljibe) | El séptimo hijo | Juntar tres prendas sin que el lobo os alcance. Jefe con dos finales: si se quema la piel, Roi va al banquete | Cinto o colmillo |

### Equipo
Cuatro huecos: **arma, ropa, sombrero y accesorio**. Los tres primeros son de una sola persona y cambian su dibujo, en el mapa y en combate. El accesorio no se ve y vale para cualquiera: estadísticas, resistencias, estados que no entran o recuperar HP y MP en cada turno. De cada pieza hay una. Se cambia en la ficha (**Esc**), donde también se ordena el grupo.

| Pieza | De quién | Hueco | Efecto | Precio |
|---|---|---|---|---|
| Espada de la mámoa | Breixo | Arma | ATQ +9 MAG +2 | 160 |
| Falcata de Decio | Breixo | Arma | ATQ +18 MAG +4 | 520 |
| Espada de la novena ola | Breixo | Arma | ATQ +28 MAG +8 Crítico +5 % | 1200 |
| Sayo azul | Breixo | Ropa | HP +14 DEF +4 | 130 |
| Loriga romana | Breixo | Ropa | HP +20 DEF +12 VEL -1 | 480 |
| Manto del ahogado | Breixo | Ropa | HP +40 DEF +15 MAG +5 Mitad de daño de Agua | 1000 |
| Casco de vigía | Breixo | Sombrero | DEF +4 | 110 |
| Casco de antenas | Breixo | Sombrero | ATQ +3 DEF +9 | 560 |
| Cayado de acebo | Cernu | Arma | ATQ +2 MAG +9 Mitad de daño de Trueno | 150 |
| Hábito de liquen | Cernu | Ropa | MP +8 DEF +4 | 140 |
| Corona de roble | Cernu | Sombrero | DEF +2 MAG +4 | 120 |
| Hoz de azabache | Sabela | Arma | ATQ +3 MAG +9 | 160 |
| Hoz de luna | Sabela | Arma | ATQ +5 MAG +17 | 540 |
| Hoz del alba | Sabela | Arma | ATQ +8 MAG +27 | 1200 |
| Lino de la moura | Sabela | Ropa | MP +10 DEF +3 MAG +3 | 150 |
| Manto de Lupa | Sabela | Ropa | MP +20 DEF +11 MAG +8 | 900 |
| Pañuelo de fiesta | Sabela | Sombrero | DEF +2 MAG +3 | 120 |
| Corona de San Juan | Sabela | Sombrero | DEF +5 MAG +7 Sin ceguera | 520 |
| Maza ferrada | Xabarín | Arma | ATQ +13 | 220 |
| Yugo de bueyes | Xabarín | Arma | ATQ +21 DEF +3 | 560 |
| Maza de piedra hincada | Xabarín | Arma | ATQ +32 DEF +5 | 1200 |
| Pellejo de oso | Xabarín | Ropa | HP +24 DEF +6 | 220 |
| Coraza de escamas | Xabarín | Ropa | HP +50 DEF +14 Mitad de daño de Fuego | 760 |
| Cuernos de toro | Xabarín | Sombrero | ATQ +4 DEF +4 | 260 |
| Corona de cera | Xabarín | Sombrero | HP +40 DEF +7 Mitad de daño de Oscuro | 700 |
| Puñales de hueso | Eira | Arma | ATQ +9 | 160 |
| Colmillos de sierpe | Eira | Arma | ATQ +17 VEL +1 | 520 |
| Filos de viento | Eira | Arma | ATQ +26 VEL +3 Crítico +10 % | 1200 |
| Coroza de juncos | Eira | Ropa | DEF +4 VEL +1 | 130 |
| Jubón de noche | Eira | Ropa | HP +20 DEF +10 VEL +2 | 720 |
| Capucha verde | Eira | Sombrero | DEF +3 VEL +1 | 120 |
| Sombrero de plumas | Eira | Sombrero | ATQ +4 DEF +6 | 540 |
| Nariz de boj | Pincheroto | Arma | ATQ +3 MAG +11 | 260 |
| Nariz de hierro | Pincheroto | Arma | ATQ +6 MAG +18 | 560 |
| Rama del roble viejo | Pincheroto | Arma | ATQ +8 MAG +28 | 1200 |
| Manto de hiedra | Pincheroto | Ropa | DEF +6 MAG +3 | 300 |
| Corcho doble | Pincheroto | Ropa | HP +30 DEF +14 Mitad de daño de Fuego | 720 |
| Sombrero de seta | Pincheroto | Sombrero | DEF +3 MAG +5 | 240 |
| Nido de mirlo | Pincheroto | Sombrero | MP +24 DEF +6 | 560 |
| Bastón de Cernu | Artai | Arma | ATQ +4 MAG +18 | 500 |
| Vara del rayo | Artai | Arma | ATQ +6 MAG +28 | 1200 |
| Túnica de estrellas | Artai | Ropa | MP +16 DEF +8 | 420 |
| Capa de tormenta | Artai | Ropa | MP +24 DEF +12 MAG +6 Mitad de daño de Trueno | 1000 |
| Sombrero de pico | Artai | Sombrero | DEF +4 MAG +5 | 380 |
| Dente de lobo | Cualquiera | Accesorio | ATQ +4 | 120 |
| Brazalete de oro | Cualquiera | Accesorio | MAG +5 | 180 |
| Torques de guerrero | Cualquiera | Accesorio | ATQ +6 DEF +6 | 520 |
| Sandalias de peregrino | Cualquiera | Accesorio | VEL +3 | 300 |
| Trébol de cuatro hojas | Cualquiera | Accesorio | Crítico +12 % | 340 |
| Ristra de ajos | Cualquiera | Accesorio | Sin veneno | 150 |
| Higa de azabache | Cualquiera | Accesorio | Sin ceguera | 150 |
| Concha de vieira | Cualquiera | Accesorio | DEF +1 Mitad de daño de Agua | 260 |
| Piedra del rayo | Cualquiera | Accesorio | Mitad de daño de Trueno y Tierra | 260 |
| Ceniza de hoguera | Cualquiera | Accesorio | Mitad de daño de Fuego | 260 |
| Bolsita de sal | Cualquiera | Accesorio | Mitad de daño de Oscuro | 320 |
| Hierba de enamorar | Cualquiera | Accesorio | HP +5 %/turno | 480 |
| Cera de abeja | Cualquiera | Accesorio | MP +5 %/turno | 480 |
| Estrella caída | Cualquiera | Accesorio | DEF +4 HP y MP/turno | 1600 |
| Cuenta de Ambata | Cualquiera | Accesorio | MP +14 MAG +4 | 300 |
| Retal de sábana | Cualquiera | Accesorio | Sin veneno Sin ceguera | 360 |
| Cabo de vela | Cualquiera | Accesorio | MAG +5 Mitad de daño de Oscuro | 340 |
| Bellota de la suerte | Cualquiera | Accesorio | HP +40 DEF +4 | 420 |
| Muda de cóbrega | Cualquiera | Accesorio | DEF +3 VEL +3 Mitad de daño de Tierra y Fuego | 560 |
| Muñeco de barro | Cualquiera | Accesorio | DEF +6 HP +5 %/turno | 560 |
| Llave puesta | Cualquiera | Accesorio | ATQ +7 VEL +2 Crítico +8 % | 560 |
| Farol de la Estadea | Cualquiera | Accesorio | MAG +8 Mitad de daño de Oscuro MP +5 %/turno | 900 |
| Cencerro de la vaca buena | Cualquiera | Accesorio | HP +70 DEF +4 VEL +3 | 900 |
| Ramo de Teixido | Cualquiera | Accesorio | HP +30 MAG +8 HP +5 %/turno | 950 |
| Farol sin buey | Cualquiera | Accesorio | ATQ +9 MAG +5 Crítico +6 % Mitad de daño de Fuego | 950 |
| Cuerno de Amaro | Cualquiera | Accesorio | HP +40 MAG +7 Mitad de daño de Agua | 800 |
| Cinto de Roi | Cualquiera | Accesorio | HP +50 DEF +5 VEL +4 | 900 |
| Colmillo del séptimo | Cualquiera | Accesorio | ATQ +14 Crítico +10 % | 900 |

### El Afiador
Vendedor ambulante con carro, toldo a rayas rojas y crema, farol y rueda que echa chispas. Se le oye el chifre antes de verlo. Está en las salazones, el monte, el puente, la fraga, el Pico, el castro, los tres mapas del Acto III, Libredón y el Alén («Yo voy a todas partes»), y cada puesto añade género al anterior. Compra a mitad de precio. Las monedas salen de los combates.

### Guardado
La historia avanza por puntos (`CHECKPOINTS`). Hay una partida **automática** y **tres huecos**.
- **Automática:** al acabar cada capítulo, con un aviso, y también al pasar de punto, cambiar de equipo, comprar, abrir un cofre o ganar un combate. Es la que abre *Continuar*.
- **Huecos:** desde la ficha del grupo (**Esc**), última fila, *Partida*. Pisar uno ocupado pide confirmarlo. Desde ahí también se vuelve al título.
- Cada partida enseña dónde va, **tiempo jugado**, grupo, nivel y monedas. Guarda niveles, equipo, zurrón y todo lo hecho. Se retoma al principio del tramo, no en el punto exacto.
- *Nueva partida* ofrece antes poner a salvo la automática. Durante el prólogo no se puede guardar.

### Repetir capítulos
Los acabados, y las mazmorras opcionales, se pueden revisitar desde el título (`src/data/chapters.ts`). Se entra con el nivel, el equipo y el zurrón de ahora, y **nada de lo que pase cambia la partida guardada**, ni el reloj. Los cofres y encargos ya hechos siguen hechos, salvo los cofres del rey Cintolo, que vuelven a estar cerrados. Quien ya no viaja con el grupo vuelve para la ocasión. El Limia se puede repetir también solo con Sabela. Los trofeos sí cuentan: sin repetir no se pueden juntar todos, porque hay dos que se excluyen.

### Trofeos
Veintinueve, en `src/trophies.ts`. Se guardan aparte de la partida, así que una nueva no los borra. Los secretos salen con un interrogante hasta que se ganan. El último, el **torque de platino**, llega solo al tener los otros veintiocho, y pone en plata el nombre del juego en la portada.

### En el móvil
Con pantalla táctil aparecen los mandos: **palanca al andar, y cuatro flechas separadas en menús y combates**, además de A, B y correr. Los avisos dejan de nombrar teclas. De pie, el juego ocupa el ancho y los mandos van debajo; tumbado, en dos columnas a los lados, y el juego se ajusta al hueco para que ningún botón tape diálogos ni menús. También se puede tocar directamente cualquier opción. Con teclado, los mandos desaparecen.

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
| Pincheroto, invocador | 56 | 28 | 8 | 12 | 14 | 7 | Nariz de roble (ATQ +2, MAG +4) |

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
Se unen a nivel: Breixo 1, Cernu 2, Eira 3, Sabela 4, Xabarín 6, Pincheroto 8, Artai 9, o al del último del grupo si es mayor.

| Personaje | Nivel | Habilidad (MP) | Efecto |
|---|---|---|---|
| Breixo | 1 | Ferro aceso (4) | Corte de Fuego (×1,4). |
|  | 3 | Fío do Alén (4) | Corte Sagrado (×1,4). |
|  | 6 | Corte de salitre (4) | Corte de Agua (×1,4). |
|  | 8 | Aguantar a liña (3) | Recibe por un aliado los golpes dirigidos a él, a mitad de daño. No cubre ataques de grupo. |
|  | 11 | Maré alta (8) | Un tajo largo como una ola: Agua a todos (×1,1). |
|  | 16 | Corte fondo (8) | Un tajo sin prisa y sin adornos (×2,3). |
|  | 22 | A novena (13) | La ola con la que se nace: Sagrado a todos (×1,7). |
| Cernu | 1 | Lóstrego (5) | Magia de Trueno (×1,6). |
|  | 3 | Casca de carballo (4) | DEF +30 % a un aliado durante 3 turnos. |
|  | 5 | Lume vello (5) | Magia de Fuego (×1,6). |
|  | 10 | Treboada (9) | Tormenta entera: Trueno a todos (×1,2). |
| Sabela | 1 | Mans quentes (4) | Cura a un aliado (MAG ×1,8). |
|  | 3 | Luz mansa (5) | Magia Sagrada (×1,5). |
|  | 6 | Auga limpa (3) | Quita los estados alterados de un aliado. |
|  | 12 | Nana (9) | Canta bajo: cura a todo el grupo (MAG ×1,1). |
|  | 16 | Luz do faro (11) | Un barrido de luz: Sagrado a todos (×1,4). |
|  | 21 | Arrolo (15) | La nana entera: cura mucho a todo el grupo (MAG ×1,9). |
| Xabarín | 1 | Bruar (2) | Atrae los golpes individuales durante 2 turnos. |
|  | 4 | Embestida (4) | Con todo el monte detrás: golpe de Tierra (×1,6). |
|  | 6 | Coiro duro (3) | DEF propia +50 % durante 2 turnos. |
|  | 13 | Fozar (6) | Levanta el suelo: Tierra a todos (×1,1). |
|  | 17 | Testarada (9) | Sin arma y sin pensar (×2,5). |
|  | 22 | Tremor (10) | Un pisotón que se nota en el valle de al lado: Tierra a todos (×1,6). |
| Eira | 1 | Man lixeira (0) | Intenta robar un objeto. |
|  | 3 | Gume sucio (3) | Golpe Oscuro (×0,9) que envenena durante 3 turnos. |
|  | 6 | Area nos ollos (3) | Ciega 2 turnos: los golpes físicos fallan la mitad de las veces. |
|  | 11 | Dous fíos (5) | Los dos puñales a la vez (×1,8). |
|  | 16 | Paso de sombra (8) | Aparece detrás: Oscuro (×2,2). |
|  | 21 | Chuvia de coitelos (11) | Nadie sabe dónde los guardaba: a todos (×1,6). |
| Pincheroto | 1 | O Cervo (8) | Llama al ciervo: Tierra a todos (×1,5). Repite a la mitad en su próximo turno. |
|  | 4 | A Londra (6) | Llama a la nutria: Agua (×1,8). Repite a la mitad en su próximo turno. |
|  | 7 | A Curuxa (7) | Llama a la lechuza: Oscuro (×1,4) y ciega. Repite a la mitad en su próximo turno. |
|  | 15 | Raíces (8) | Arraiga al grupo: DEF +30 % a todos durante 3 turnos. |
|  | 18 | O Souto (12) | Da sombra un momento: cura a todo el grupo (MAG ×1,5). |
|  | 23 | Toxo bravo (13) | Un tojal entero, de golpe: Tierra a todos (×2). |
| Artai | 1 | Faísca (4) | Magia de Trueno (×1,4). |
|  | 4 | Labarada (7) | Magia de Fuego a todos (×1,1). |
|  | 8 | Alento desatado (6) | Su próximo hechizo hace el doble. Le cuesta un 10 % de sus HP. |
|  | 18 | Sarabia (8) | Granizo: Agua a todos (×1,3). |
|  | 21 | Raio mestre (11) | El rayo de Cernu, por fin (×2,5). |
|  | 24 | Fogo de estrelas (15) | Cae despacio: Sagrado a todos (×1,9). |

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
| **O Urco (de vuelta)** | 120 | 20 | 6 | 10 | 9 | Fuego | Agua |
| Lobo de la niebla | 26 | 13 | 4 | 2 | 11 | Fuego | – |
| Loba vieja | 104 | 54 | 9 | 6 | 15 | Fuego | – |
| Ahogado | 56 | 26 | 8 | 4 | 6 | Trueno | Agua |
| Trasno | 42 | 22 | 6 | 6 | 15 | Fuego | Tierra |
| Sombra hueca | 62 | 10 | 6 | 30 | 10 | Sagrado | Oscuro |
| Lavandeira | 92 | 12 | 8 | 34 | 8 | Oscuro | Agua |
| Vigía de Lupa | 60 | 26 | 12 | 4 | 9 | Trueno | – |
| **Caturo** | 440 | 64 | 12 | 10 | 9 | Agua | Tierra |
| Estaca | 40 | 0 | 4 | 4 | 1 | Fuego | Agua |
| Tardo | 110 | 50 | 9 | 40 | 12 | Sagrado | Oscuro |
| **Xabarín** | 880 | 74 | 20 | 6 | 14 | Fuego | Tierra |
| Legionario | 150 | 74 | 20 | 4 | 9 | Tierra | – |
| Sagitario | 115 | 72 | 10 | 4 | 14 | Oscuro | – |
| **Decio, decurión** | 850 | 80 | 22 | 8 | 14 | Trueno | – |
| Cóbrega | 125 | 76 | 12 | 36 | 15 | Agua | Tierra |
| **Olláparo** | 900 | 100 | 18 | 6 | 11 | Oscuro | Tierra |
| **La Sierpe del Pico** | 1350 | 72 | 24 | 44 | 12 | Agua | Fuego, Tierra |
| **Lupa** | 1300 | 82 | 20 | 60 | 17 | Sagrado | Oscuro |
| Hilo | 150 | 0 | 10 | 4 | 1 | Fuego | Oscuro |
| **Cóbrega vieja** | 620 | 82 | 16 | 40 | 14 | Oscuro | Tierra |
| **Amaro, el que toca** | 900 | 60 | 18 | 62 | 11 | Tierra | Agua |
| **O sétimo fillo** | 1000 | 88 | 18 | 30 | 19 | Fuego | Oscuro |
| Raposo | 78 | 46 | 7 | 10 | 18 | Trueno | – |
| Fuego fatuo | 74 | 10 | 5 | 44 | 13 | Agua | Fuego, Oscuro |
| Murciélago | 48 | 24 | 5 | 18 | 17 | Trueno | Oscuro |
| Penedo | 190 | 74 | 28 | 6 | 6 | Tierra | Fuego, Trueno |
| Sapo de pozo | 84 | 28 | 9 | 26 | 9 | Oscuro | Agua |
| Hondero | 110 | 70 | 9 | 4 | 15 | Agua | – |
| Chuchona | 96 | 28 | 9 | 20 | 16 | Fuego | Oscuro |
| Raqueiro | 200 | 88 | 16 | 50 | 13 | Agua | – |
| Cuervo del cabo | 150 | 82 | 10 | 40 | 20 | Sagrado | Oscuro |
| Centolla vieja | 230 | 92 | 32 | 30 | 7 | Tierra | Agua, Fuego |
| **O Vákner** | 1500 | 94 | 22 | 40 | 17 | Sagrado | Oscuro |
| **O Sapo Vello** | 1700 | 82 | 24 | 60 | 11 | Tierra | Agua |
| **O Urco (en la puerta)** | 1100 | 96 | 20 | 50 | 15 | Fuego | Agua |
| **O Solpor** | 2100 | 78 | 24 | 78 | 15 | Agua, luego Oscuro | Fuego, Sagrado |
| Sediento | 215 | 70 | 12 | 66 | 9 | Agua | Oscuro |
| Raigón | 270 | 110 | 18 | 62 | 11 | Fuego | Agua |
| Olvidado | 200 | 20 | 14 | 70 | 12 | Trueno | Oscuro |
| **O Que Bebe** | 2300 | 92 | 24 | 60 | 15 | Sagrado | Oscuro, Agua |

**Reparto de elementos.** Enemigos débiles a cada uno: Fuego 11, Agua 8, Trueno 7, Sagrado 6, Tierra 6, Oscuro 5. En cada tramo de la historia hacen falta al menos tres, y el grupo ya los tiene: Cernu y Artai llevan Trueno y Fuego; Breixo, Fuego y Agua; Sabela, Sagrado y Agua; Xabarín, Tierra; Eira, Oscuro; Pincheroto, los de sus criaturas. `tests/world.test.ts` avisa si un elemento pasa del 28 % de las debilidades.

Los valores son de base: cada combate los multiplica (`power` para el daño y `bulk` para la vida, en `encounters.ts`) según el nivel con que se llega.

- **Trasnos.** Rápidos y tramposos: los que más amagan.
- **Caturo, o Gardián do Salgadoiro.** Entregó a los muertos de su aldea para que Lupa respetase a los vivos. Drena a Sabela, atada a dos estacas débiles al Fuego, y se cura 18 HP por estaca. Al romper las dos, Sabela se suma al combate. *Enseña a elegir objetivo.*
- **Xabarín.** Lupa le hizo creer que la barca trajo la peste que mató a los suyos. Escarba un turno y embiste. Al 30 % de HP se le agrieta la máscara y se detiene: no se le mata. *Enseña a leer avisos.*
- **O Que Sostén.** Los obreros ahogados al levantar el puente, fundidos con el pilar del sello. Pancada, Derrube, Pancada y **Crecida**, que golpea a todo el grupo. Un turno antes el río se retira. Se le puede robar *Agua de las nueve olas*, que levanta a un caído. *Enseña el relevo.*
- **Decio, decurión.** Pelea entre dos legionarios y ordena la carga. Es el jefe más duro si no se para nada.
- **Olláparo.** Un ojo y ninguna malicia: «Nadie pasó. Yo lo vi». Resiste Tierra y es débil a lo Oscuro.
- **La Sierpe del Pico.** Avisa antes del aliento. Al 40 % muda la piel y ataca más seguido.
- **Lupa.** Dos hilos le devuelven 40 HP cada uno; se pueden cortar. Al 12 % suelta el cuchillo.
- **O Vákner.** Guardaba el camino a la puerta y nadie le avisó de que estaba cerrada. Solo ataca a quien vuelve.
- **O Sapo Vello.** Se traga a las almas para que no se cansen esperando. Al 10 % tose y las suelta.
- **O Urco, en la puerta.** Huele a Breixo y cree que por fin viene. Al 20 % se da cuenta de que está vivo.
- **O Solpor.** El sol, atascado cuarenta años en el mismo arco. A mitad de combate cambia de debilidad.
- **O Que Bebe.** Al 50 % se abre y cambia de ataques. Débil a lo Sagrado.

### Equilibrio
Medido con `npx vite-node tools/tune.ts 150 "" ver`: 150 combates por fila, sin parar nada, con el nivel y el equipo habituales (`src/data/stages.ts`). El margen es de unos puntos.

| Pelea | Victorias | Turnos | Caídas |
|---|---|---|---|
| afogados | 97 % | 11 | 0,1 |
| manada | 100 % | 12 | 0,0 |
| trasnos | 100 % | 13 | 0,2 |
| revolta | 100 % | 13 | 0,1 |
| sombras | 98 % | 13 | 0,1 |
| vixias | 100 % | 14 | 0,6 |
| resaca | 100 % | 12 | 0,4 |
| lavadoiro | 100 % | 10 | 0,9 |
| colada | 99 % | 15 | 0,4 |
| pios | 100 % | 14 | 0,3 |
| caturo | 85 % | 32 | 1,7 |
| tardos | 98 % | 18 | 0,8 |
| fogos | 99 % | 18 | 1,3 |
| brezal | 99 % | 19 | 0,8 |
| xabarin | 95 % | 31 | 1,5 |
| riada | 99 % | 26 | 1,7 |
| o-que-sosten | 95 % | 62 | 1,1 |
| patrulla | 99 % | 17 | 1,9 |
| leva | 99 % | 20 | 2,6 |
| decurion | 93 % | 44 | 3,1 |
| cobras | 100 % | 15 | 1,2 |
| galeria | 100 % | 12 | 0,8 |
| ollaparo | 97 % | 34 | 3,8 |
| serpe | 95 % | 58 | 1,8 |
| garda | 100 % | 16 | 0,7 |
| ronda | 100 % | 16 | 0,9 |
| pozo | 100 % | 15 | 0,9 |
| cisterna | 100 % | 18 | 1,1 |
| lupa | 93 % | 50 | 2,9 |
| toxal | 99 % | 17 | 2,3 |
| breixeira | 97 % | 15 | 2,5 |
| vakner | 96 % | 45 | 2,9 |
| sapovello | 95 % | 47 | 4,3 |
| naufraxio | 100 % | 18 | 2,4 |
| marusia | 100 % | 14 | 1,1 |
| urco-porta | 99 % | 34 | 3,5 |
| solpor | 98 % | 61 | 1,4 |
| raigames | 100 % | 18 | 0,9 |
| esquecidos | 100 % | 17 | 1,5 |
| ente | 94 % | 73 | 3,6 |
| asolagados | 100 % | 22 | 0,0 |
| algas | 100 % | 18 | 1,0 |
| amaro | 91 % | 47 | 3,7 |
| vella | 99 % | 37 | 2,6 |
| touza | 100 % | 16 | 1,0 |
| uiveos | 100 % | 16 | 2,2 |
| lobishome | 91 % | 48 | 3,4 |

### Equilibrio de O Que Sostén
Medido con `npm run sim 250` (250 combates, IA sencilla que ni defiende ni roba):

| Grupo | Victorias | Relevos por combate |
|---|---|---|
| Eira en la reserva (por defecto) | 93 % | 0,66 |
| Cernu en la reserva | 94 % | 0,54 |
| Xabarín en la reserva | 94 % | 0,90 |
| Sabela en la reserva | 87 % | 0,98 |
| Cuatro, sin reserva | 57 % | 0,00 |
| Cinco, solo con Atacar | 0 % | 1,00 |
| Pincheroto en lugar de Cernu, Eira en la reserva | 90 % | 0,90 |

| Aciertos al parar (grupo por defecto) | Victorias | Turnos |
|---|---|---|
| 0 % | 93 % | 62 |
| 25 % | 100 % | 61 |
| 50 % | 100 % | 59 |
| 100 % | 100 % | 48 |

El jugador automático usa los especiales en cuanto puede, con un 60 % de aciertos.

## 6. Capítulos

### Prólogo: A sombra da barca

1. **La aldea.** Camala, tía de Breixo, lo manda a por la red y le da dos panes. Los vecinos dejan pistas sin explicarlas: los muertos ya no visitan los sueños y las ofrendas se vuelven polvo.
2. **La barca.** Al recoger la red entra una barca de piedra sin remos ni vela. Teodoro y Atanasio preguntan por una tumba; Medamo los manda a Lupa y ellos suben con el cuerpo en angarillas. Breixo lo ve sin intervenir.
3. **O Urco.** Al tocar la piedra, los perros aúllan y sale del mar el perro negro de la cadena, que viene a por alguien. Breixo le corta el paso. **Esta pelea no se puede ganar:** no tiene técnicas, sus golpes apenas hacen daño y, tras dos dentelladas que sirven para aprender a parar, la marea se lo lleva.
4. **Ahogado.** Cartel con su nombre y su muerte. En el Alén, los muertos le cuentan que algo los bebe tierra adentro y que el Urco, sin puerta a la que llevarlos, anda perdido. Un hombre con una red lo levanta; no se le ve la cara. **Nueve olas** lo devuelven a la orilla: a la novena se nace.
5. **La vuelta.** Breixo se levanta con *Ferro aceso* y una espiral en la palma. Mismo enemigo, ahora débil al Fuego. Al 15 % el Urco se para, le huele la mano y vuelve al mar.
6. **Cernu.** Lo ha visto ahogarse y volver. Regla del grupo: los discípulos no deben saberlo. Despedida de Camala y fin.

**Se recoge en el Acto IV:** en el Alén está el hombre de la red, y esta vez Breixo le ve la cara. Al final, el Urco va delante de los muertos, sin cadena.

No se nombra a quien bebe a los muertos ni se insinúa que Lupa esté controlada.

Equilibrio de la vuelta (1.000 combates): 97 % de victorias usando la técnica sin parar nada, 100 % parando la mitad y 0 % solo con Atacar. Atacando y parando la mitad se gana el 89 %: se aprende una cosa o la otra. La primera pelea se pierde siempre, y hay un test que lo comprueba.

### O Salgadoiro
Dos noches después, ría arriba. El grupo se adelanta a la comitiva.

1. **Los ahogados.** Muertos sin nadie dentro. Uno lleva el nudo de un vecino de Bamio. Después, la **mámoa**: antorchas, trasnos y la moura.
2. **Eira** está rodeada por tres vigías y mete a Breixo en la pelea. Lleva una chapa con la espiral del sello. Después, la **gruta** (*As Furnas*): compuertas de marea y lavandeiras.
3. **Las salazones.** Fosas vacías, sal que no sala y vecinos atrancados. Caturo ata a Sabela a dos estacas que beben: entrega a los muertos para salvar a los vivos.
4. **El amanecer.** Caturo reescribe los nombres raspados del ara. Teodoro y Atanasio pasan con el cuerpo sin saber nada: «Alguien nos guarda».

Opcionales: una manada en la arena y tres ahogados en una tina. La partida se guarda sola tras cada tramo de la historia y se retoma con *Continuar*.

Equilibrio de Caturo (250 combates):

| Cómo se juega | Victorias |
|---|---|
| Rompiendo las estacas | 92 % |
| Parando el 40 % | 100 % |
| Sin tocar las estacas | 1 % |
| Solo con Atacar | 0 % |

### Del monte al Alén

| Capítulo | Qué ocurre | Cierre |
|---|---|---|
| **O monte** | Tardos, la Estadea dando vueltas al soto y Xabarín en el claro. Sus once muertos van en la fila | «Once velas siguen a un hombre, monte abajo» |
| **A ponte** | Noche junto al fuego, con una conversación por personaje. Bajo el arco, O Que Sostén | El puente queda agrietado y el carro cruza |
| **A fraga talada** | El carballo talado y Pincheroto. El campamento, Decio y la jaula abierta | El puente cae con la tropa encima: «el primer milagro» |
| **O Pico Sacro** | La pedra de abalar pide la verdad. Artai, el olláparo y la Serpe | Cernu coge la cuerda del sello, que solo se sujeta desde el otro lado, y muere. Los toros despiertan mansos |
| **O castiñeiro** | Lo entierran bajo un castaño. Prometen volver a contárselo. Se une Artai | Los del carro rezan ante una tumba sin nombre |
| **O alxibe** | Mazmorra bajo el castro, por donde Lupa metía a Xabarín | Sale al patio |
| **Castro Lupario** | Un castro que duerme de pie. Dos hilos que cortar y Lupa | Lupa explica los sellos, y que alguien cerró la puerta |
| **O Vákner** | De día se buscan tres pistas de qué hace la bestia. De noche ella sigue vuestro rastro por el mismo mapa: si se retrocede, gana terreno | El Vákner enseña el camino: por ahí pasaban los muertos |
| **Teixido** | «Vai de morto quen non foi de vivo». Tres almas que subir a hombros sin pisar a las que cruzan. Sin combates hasta arriba | O Sapo Vello suelta a los que se tragó, y entre ellos a Clouto, el hermano de Eira |
| **Ara Solis** | Tres discos de bronce llevan la luz del sol al altar. El Urco y O Solpor | Navia lo cuenta todo, la media concha vuelve al arco y la puerta se abre |
| **Libredón e o Alén** | Mientras arriba cavan la tumba, el grupo baja. Tres luces, cada una de alguien, y Cernu aguantando la cuerda. Navia lo espera a la salida | O Que Bebe cae y los nombres salen |
| **A aldea** | Regreso con todos y banquete, con muiñeira, olláparo y una cuchara de menos | «¿Y la red?» |
| **O castiñeiro** | Visita a Cernu y despedidas | La cuchara aparece |
| **Oitocentos anos despois** | Paio y las luces | «Un campo entero de estrellas» |

### Postgame: Un ano despois y O Limia
Al acabar la historia, *Continuar* lleva a la aldea un año después. Breixo ya está con Sabela. Un emisario llega del Limia, donde a la gente se le caen los nombres, y dice por dónde anda cada compañero. Se puede ir a por todos, a por alguno o a por nadie: el Limia está abierto desde el principio.

| Sitio | A quién se encuentra | Idea propia | Encargo | Jefe |
|---|---|---|---|---|
| **A cova do rei** | Eira | Contar el tesoro de tres salas; los cofres se cobran al final | El espejo roto | O rei Cintolo |
| **O monte queimado** | Pincheroto | Llevar agua en un caldero que gotea | Cuatro arbolitos | A Queima |
| **O Pindo** | Artai | Rayos que avisan en el suelo; se espera bajo las losas | Una para cada esquina | O Tronante |
| **As Médulas** | Xabarín | Trombas de agua por las galerías | Los que tosen | O Monte Baleiro |

Las cuatro no son igual de duras, y el juego no dice en qué orden convienen. Quien va a por todos llega al Limia más fuerte y mejor equipado. El último jefe se ajusta a cuántos van (`crowd`), pero con menos gente sigue siendo más difícil. Al volver, la conversación cambia según quién esté.

1. **El vado.** Se cruza de uno en uno y quien está en el agua olvida quién es. Se le devuelve con una frase que solo conoce quien ha jugado. Fallar no castiga. Breixo va el último, y son los demás quienes lo llaman.
2. **El campamento.** Una lista con seis nombres y dos pistas más que descartan a cinco.
3. **O Que Respondeu.** Quien recibe *Probarse un nombre* se queda sin técnicas ni especial hasta que otro gasta un turno en **Llamar**; pararlo entero lo evita. Con la mitad de la vida empieza a escuchar, y entonces su nombre termina el combate. Uno equivocado lo cura un 6 %. También se le puede vencer por la fuerza, con otro final. Sin parar nada y sin llamarlo: 97 % de victorias, 68 turnos.

## 7. Folclore

Todo lo extraño sale de la tradición gallega, llevado a antes de los nombres cristianos. Regla: **ninguna criatura es mala porque sí**; el ente les ha quitado o torcido algo.

| Tradición | Uso previsto |
|---|---|
| Nove ondas (A Lanzada) | Hecho: devuelven a Breixo a la vida en el prólogo, son su especial y el objeto que levanta a los caídos |
| O Urco | Hecho: el perro negro que sale del mar y anuncia la muerte. Abre y cierra la historia |
| Afogados, Raíña Lupa, sierpe del Pico Sacro, toros bravos | Hecho |
| Santa Compaña | Hecho, sin cruz ni caldero: la *Estadea*, los muertos en fila con luces. No se vence: se evita |
| Mouros e mouras | Hecho: la moura de la mámoa y su liño. El mercader es el Afiador |
| Lavandeiras | Hecho: enemigo que cura a los demás, y un encargo en la gruta donde hay que torcer la ropa en su mismo sentido |
| Lobishome | Hecho: mazmorra opcional *O sétimo fillo*. Se lucha con él y se decide si quemar la piel |
| Trasnos e tardo | Hecho: trasnos en la mámoa, tardos en el monte |
| Olláparo | Hecho: jefe en el Pico Sacro, al que se engaña siendo «nadie» |
| Nubeiro, chuchona, fuego fatuo | Hecho: enemigos del Xiabre, el castro y el monte |
| Cidade asulagada | Hecho: mazmorra opcional. Las campanas son aquí cuernos |
| Teixido | Hecho: «Vai de morto quen non foi de vivo», con lagartos y sapos que son almas, y la hierba de enamorar. Aún sin santo |
| Pedras de abalar | Hecho: la entrada del Pico se mueve si se le dice la verdad |
| Vákner | Hecho: la bestia del camino a Fisterra, jefe del Acto III |
| Ara Solis | Hecho: el altar del sol en el cabo, y la puerta por donde salen los muertos |
| Río Limia, o Leteo | Adelanto jugable: quien cruza olvida, y hay que llamarlo por su nombre |
| Raqueiros | Hecho: enemigos y un encargo, con el farol colgado del buey |

## 8. Dirección de arte

Pixel art estricto, al estilo de los 16 bits.

- **Rejilla de 320×180** para escenarios, interfaz, texto y efectos. **Las figuras van al doble de densidad**: ocupan lo mismo, con cuatro veces más píxeles, como en *Final Fantasy Resonance*. Por dentro se pinta a 640×360 y se amplía por un factor entero.
- **Paleta única** (`R` en `src/scenes/pixels.ts`), en rampas de sombra a luz. Nada usa colores fuera de ella.
- **Sin transparencias ni degradados suaves:** niebla, luz, sombras y fundidos van con trama.
- **Luz:** fría desde arriba a la izquierda; canto cálido a la derecha por la antorcha. Contorno oscuro.
- **Personajes:** cabezones y de cuerpo pequeño, unas dos cabezas y media de alto y unos 60 px propios (30 del escenario), con pliegues, correajes y seis tonos por material. La cara son los ojos, separados por el ancho de uno: sin nariz ni boca. Cada uno tiene su peinado: cinta y pelo corto Breixo, trenza Eira, pano de liño Sabela, trenza en la sien Artai. Las piezas se funden entre sí con trama de 4×4 y contornos interiores suaves; solo la silueta es oscura. Al andar, los brazos van enteros adelante y atrás; de frente y de espaldas se ven siempre los dos, y el que se aleja se acorta sin doblarse. Una ficha por personaje (`LOOKS` en `src/scenes/people.ts`) se viste sobre un esqueleto común; las piezas se modelan con `sculpt.ts`. En combate hay quince posturas y el arma está siempre en la mano; en el mapa cuelga del cinturón. Andan en ocho pasos y todo el grupo va en fila detrás de quien se maneja, reserva incluida. Tienen rampas propias (`H` en `pixels.ts`); los escenarios siguen con `R`.
- **Ataques:** cada personaje turna dos o tres ataques corrientes propios y cada técnica tiene su movimiento: carrera, salto, giro, embestida, sombra, lluvia de puñales. Corre hasta el blanco, golpea y vuelve. El filo toma el color del elemento. Los enemigos corren, saltan, lanzan magia o tiran a distancia, siempre con el impacto en el mismo instante, para que la parada no cambie. Todo está en `src/scenes/moves.ts` (coreografía) y `strikes.ts` (dibujo); el daño no depende de ello.
- **Portada** (`cover.ts`): una ría de noche, la luna y la barca de piedra; por el monte cruza la Estadea con sus velas. En la orilla espera, de espaldas, el grupo de la partida, vestido como va. El nombre sale de la niebla al abrir el juego.
- **Calidad gráfica:** tres niveles, en *Opciones* o con **G**, y se recuerda. *Baja* quita sombras proyectadas, nubes, resplandores y viñeta, y deja menos lluvia y chispas. *Media* es la de siempre. *Alta* añade halo, rayos de luz, reflejos en el suelo mojado y más partículas. La primera vez sale alta en el ordenador y media en el móvil; si nadie ha elegido y el equipo no llega, baja sola a media (`src/scenes/quality.ts`).
- **Paisaje:** `src/scenes/nature.ts` reúne ruido, follaje, hierba, nubes y suelos, comunes a mapas y combates. Hay hojas, luciérnagas, polvo o chispas en el aire según el sitio, salpicaduras de lluvia, humo en las casas y charcos en los caminos.
- **Enemigos:** a la escala del grupo; las bestias, en `beasts.ts`. Solo son enormes los guardianes de los sellos y O Que Bebe.
- **Rótulos:** mayúsculas de inscripción romana con interpuntos (`src/ui/capitals.ts`).
- **El Alén** usa los tonos del sello: suelo claro, roca negra y un canto de luz donde acaba el camino. Se tiñe una sola vez al cargar (`src/map/souls.ts`). Solo tienen color los vivos, Cernu y el Afiador.
- **Idioma:** castellano y gallego, en *Opciones*; se recuerda. El juego se escribe en castellano y cada frase se busca en `src/data/gl/` al pintarla (`src/ui/lang.ts`). Un test avisa si falta alguna. En castellano quedan en gallego los nombres propios, los títulos de capítulo, las técnicas y las criaturas.
- **Letra propia de 5×7** en `src/ui/pixelfont.ts`. Un test avisa si un texto usa un carácter sin dibujar.

## 9. Sonido

Todo se sintetiza en el navegador (`src/audio/`), sin archivos. Empieza con la primera pulsación y **M** lo silencia.

- **Música:** ocho piezas en 6/8, en modo dórico y sobre un bordón continuo: aldea, camino, cueva, Alén, alba, fiesta, combate y jefe. Gaita, frauta, arpa, voces y cuerna se turnan la melodía en cada vuelta; arpa, bombo y pandeireta acompañan. Tras un combate, la del mapa sigue donde estaba.
- **Lugar:** lluvia, mar, río, viento, lumbre y gotas suben o bajan según dónde se esté. Bajo tierra todo suena con más eco, y los pasos cambian con el suelo.
- **Efectos:** uno por elemento y por gesto. Los que más se repiten varían un poco de tono. El aviso de golpe es siempre igual: se aprende de oído.

## 10. Código

TypeScript, Vite y Canvas 2D. El motor (`src/combat/`) no conoce el dibujo: devuelve una lista de eventos que la escena reproduce. Por eso se puede testear y simular.

| Ruta | Contenido |
|---|---|
| `src/data/` | Personajes, habilidades, objetos, enemigos, encuentros y diálogos |
| `src/combat/` | Cola, fórmulas, relevo, IA enemiga y jugador automático |
| `src/scenes/` | Título, combate, escenarios (`stage.ts`), sprites y efectos |
| `src/data/regions.ts`, `src/scenes/atlas.ts` | Regiones, caminos y mapa de Iria |
| `src/map/` | Exploración, guiones de cada capítulo (`act1.ts` a `act4.ts`; `act4.ts` es el Acto III, que se hizo el último), encargos (`errands.ts`), visitas libres y mazmorras opcionales (`roam.ts`), peleas de la historia (`fights.ts`) y dibujo de los mapas |
| `src/map/post.ts`, `src/map/limia.ts` | Postgame |
| `src/data/gl/`, `src/ui/lang.ts` | Traducción al gallego |
| `src/trophies.ts` | Trofeos |
| `src/audio/` | Efectos, canciones y mezcla |
| `src/save.ts`, `src/data/progress.ts` | Guardado, revisitas y experiencia |
| `src/data/chapters.ts`, `src/ui/saves.ts`, `src/scenes/saves.ts` | Capítulos que se repiten, página de guardar y pantalla de cargar |
| `src/ui/` | Menús, entrada y dibujo de interfaz |
| `tests/`, `tools/sim.ts`, `tools/tune.ts`, `tools/texts.mjs` | Tests, simulador, ajuste de los capítulos nuevos y lista de textos por traducir |

`npm run dev` para jugar, `npm test`, `npm run sim`, `npm run build`. Con `?seed=123` en la URL se repite la misma tirada de azar.

## 11. Siguientes pasos

1. Repaso completo con una persona a los mandos: hasta ahora la ha recorrido entera un jugador automático.
2. Escuchar la música y los efectos, que solo se han medido por volumen.
3. Nombre del protagonista a elegir (Breixo por defecto).
4. Especiales combinados entre dos personajes y más conversaciones al descansar.
5. Una lectura del gallego por alguien que lo hable a diario.
