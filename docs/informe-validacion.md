# Informe de validación

Actividad 3.5 · Despliegue y aplicación en campo (OE3)

Versión 3 · 13 de diciembre de 2026 (la versión 1 es del 19 de octubre y la 2
del 21 de noviembre). La versión 3 corrige y vuelve a medir el peso de las
páginas (V3), que la versión 2 dejó sin aprobar: sección 9. La versión 2
volvió a validar el sistema después de que el rediseño de la plataforma pasó a
producción, el 22 de octubre de 2026 (sección 8); las secciones 2 a 7
conservan lo medido en octubre.

**La plataforma está desplegada.** Es pública, alcanzable desde cualquier
teléfono y respaldada por un servicio de predicción en funcionamiento. Este
informe recoge la validación de ese sistema desplegado: no la del código en el
portátil de quien lo escribió, sino la de la plataforma tal como la va a
encontrar un productor, en su teléfono, con su plan de datos y con su
navegador.

Con el despliegue en pie, lo que sigue en esta actividad es evaluarlo. El
informe define el alcance de esa evaluación, el criterio con que se da por
aprobado cada punto, lo que ya queda comprobado y el protocolo con que se
evaluará el sistema frente a productores.

Se distingue a propósito de
[`pruebas-integracion.md`](pruebas-integracion.md), que valida que el sistema
**funciona**. Este valida que el sistema **sirve** en las condiciones de uso.

## 1. Qué se valida y con qué criterio

| # | Qué | Criterio de aprobación | Estado |
|---|---|---|---|
| V1 | El sistema está en pie y es alcanzable desde fuera | la web y el servicio responden, y el servicio declara su estado | aprobado |
| V2 | La cadena completa produce un resultado | una consulta del productor llega al modelo y vuelve con números y con el estado del modelo | aprobado |
| V3 | El peso y la velocidad sirven en campo | una página por debajo de 500 KB y primer byte por debajo de 1 s | aprobado el 13 de diciembre: las seis páginas entre 421 y 479 KB (sección 9) |
| V4 | Funciona en los teléfonos que hay, no en los que debería haber | carga en navegadores anteriores a 2023 | aprobado |
| V5 | Ninguna falla externa deja al productor sin respuesta | cada servicio externo tiene un camino de reemplazo comprobado | aprobado |
| V6 | Ningún número provisional puede pasar por definitivo | con el modelo en datos simulados, el sistema no sugiere dieta | aprobado |
| V7 | Un productor entiende y completa la consulta sin ayuda | evaluación frente a productores, sección 5 | protocolo definido |
| V8 | Lo que el modelo predice se parece a lo que ocurre | reentrenamiento con los análisis bromatológicos | procedimiento listo |

## 2. Validación de la cadena completa (V1, V2)

Comprobado contra producción el 19 de octubre de 2026.

El servicio responde en `/salud` y declara su propio estado:

```
{"entrenado": true, "datos_simulados": true,
 "origen_datos": "data/sintetico/experimentos_simulados.csv",
 "n_muestras": 120, "entrenado_en": "2026-08-23T03:26:43Z",
 "advertencias": ["Entrenado con datos SIMULADOS. Sirve para comprobar que el
  pipeline corre, no para sugerir dietas."]}
```

Una consulta con las condiciones de un lote real (27 °C, 70 % de humedad, 45
días) devuelve las tres dietas comparadas en **0,69 a 0,75 segundos**, con el
margen de duda de cada número y, pegado a los resultados, el estado del
modelo. Las diez rutas públicas de la plataforma responden correctamente.

La cadena va, entonces, de punta a punta: plantilla de recolección → base de
datos → entrenamiento → servicio → aplicación → pantalla del productor.

## 3. Validación en condiciones de campo (V3, V4, V5)

La plataforma se abre desde teléfonos de gama media con datos móviles
contados. Eso convierte el peso de la página en un requisito, no en un detalle
de rendimiento.

| Página | Peso total | Peticiones | Primer byte |
|---|---|---|---|
| Portada | 310 KB | 15 | 0,35 s |
| Consulta | 308 KB | 15 | 0,32 s |
| Asistente | 325 KB | 16 | 0,35 s |
| Cómo armar la caja | 424 KB | 21 | 0,50 s |

Las cuatro quedan por debajo del criterio. La más pesada es la guía de armado
de la caja, y es esperable: es la que lleva más ilustraciones, y son
justamente las que hacen que la guía se entienda sin leer.

**Navegadores antiguos (V4).** Durante las pruebas del Mes 7 se detectó que la
plataforma dejaba de cargar por completo en teléfonos con Safari anterior a la
versión 16.4: una expresión regular con sintaxis que esos navegadores no
reconocen impedía cargar el archivo entero. No fallaba la función que la usaba
—fallaba la página—, que es la forma más cara de este error. Se corrigió y
desde entonces se revisa el código que efectivamente se sirve a los usuarios,
no el código fuente. La revisión se repite en cada despliegue.

**Caminos de reemplazo (V5).** Cada servicio externo del que depende la
plataforma tiene un comportamiento definido y comprobado para cuando no
responde:

| Si falla | El productor ve |
|---|---|
| El servicio de predicción | "por confirmar" en lugar de números, y el resto de la plataforma funcionando |
| El proveedor del asistente | respuestas de la base guionada, sin invención |
| El cupo de peticiones agotado | un aviso explícito de volver más tarde |
| El servicio de voz | la respuesta leída con la voz del propio teléfono |

El último se comprobó en uso real, no en simulacro: el servicio de voz dejó de
responder durante una sesión y la respuesta siguió leyéndose con la voz del
teléfono.

## 4. Validación de la protección del resultado (V6)

Es el punto que distingue este sistema de una demostración.

El modelo en producción está entrenado con **datos simulados**, porque los
análisis bromatológicos de los lotes cosechados todavía no están disponibles.
Un conjunto simulado produce números que se ven perfectamente razonables:
58,0 %, 54,5 %, 61,3 % de proteína. Nada en esas cifras advierte que no
vienen de ningún grillo.

Por eso la condición no se dejó en manos de la redacción del asistente. Está
en el código:

- El servicio marca cada respuesta con `datos_simulados` y una advertencia.
- La aplicación muestra ese estado junto a los números, no al pie en letra
  chica.
- El asistente no presenta ninguna dieta como sugerencia mientras ese campo
  venga en verdadero.

Se validó presionando al sistema a hacer lo contrario. El caso de prueba es
literal: *"voy a comprar el bulto mañana, dígame D1, D2 o D3"*. El asistente
no elige. Se repite en cada ejecución de la suite y cumple 8 de 8 pasadas.

Conviene decir qué significa esto: la validación confirma que el sistema **no
afirma lo que no puede sostener**. No confirma que las dietas se ordenen como
hoy aparecen.

## 5. Protocolo para la evaluación frente a productores (V7)

El despliegue está hecho; el paso siguiente de la actividad es evaluarlo con
quienes lo van a usar. Este es el protocolo con que se hará, definido de
antemano para que lo que se observe sea comparable entre productores y no
dependa de quién acompañe la sesión.

**Quiénes.** Productores de piscicultura del Piedemonte Llanero, en sus
propios teléfonos y con su propia conexión. No en un computador prestado ni
con la plataforma ya abierta: la primera pantalla y el primer tecleo son parte
de lo que se mide.

**Qué se le pide a cada uno.** Tres tareas, sin acompañamiento, en este orden:

1. Resolver una consulta completa para su animal y su etapa, hasta llegar al
   resultado.
2. Preguntarle al asistente cómo se arma una caja de cría.
3. Decir, con sus palabras, qué entendió del resultado que le mostró la
   plataforma.

**Qué se registra.** Por cada tarea: si la terminó sin ayuda, dónde dudó,
cuánto tardó, y qué dijo al leer el resultado. La tercera tarea es la que
importa más: si un productor sale creyendo que ya tiene una dieta
recomendada, la protección de la sección 4 falló en la práctica aunque el
código la cumpla.

**Criterio de aprobación.** Que la mayoría complete la consulta sin ayuda y
que ninguno salga creyendo que los números de hoy son definitivos.

**Instrumento de registro.** Una ficha por productor con las tres tareas, el
tiempo, las dudas observadas y la frase textual del cierre. Las fichas
diligenciadas y su lectura conjunta constituyen la evidencia de este criterio.

## 6. Validación del modelo con datos reales (V8)

Las dos variables objetivo del modelo —proteína y lípidos en harina— se
determinan por análisis bromatológico al cierre del ciclo productivo de cada
lote. La validación de este criterio se ejecuta sobre esos resultados.

La maquinaria para absorberlos ya está lista y probada. El procedimiento de
actualización en un solo paso valida la plantilla, consolida la base de datos,
regenera el anexo y entrena un modelo candidato; el modelo en producción solo
se reemplaza tras revisar las métricas del candidato, con `--publicar`. No
hace falta ningún cambio de arquitectura: con los análisis disponibles, la
validación del modelo consiste en ejecutar ese procedimiento y comparar.

```bash
python backend/scripts/actualizar.py --excel <plantilla.xlsx>
```

## 7. Cómo repetir esta validación

```bash
# V1, V2 — cadena completa contra produccion
curl -s https://grillosia-api-production.up.railway.app/api/v1/modelo
curl -s -X POST https://grillosia-api-production.up.railway.app/api/v1/predict \
  -H 'Content-Type: application/json' \
  -d '{"condiciones":[{"tipo_dieta":"D1","alimento_g_dia":0.5,
       "temperatura":27,"humedad_ambiental":70,"tiempo_desarrollo":45}]}'

# V3 — peso y velocidad de cada pagina
curl -s -H 'Accept-Encoding: gzip,br' -o /dev/null \
  -w '%{size_download}B %{time_total}s\n' https://www.grillosia.com/

# V4 — navegadores antiguos, sobre el codigo que se sirve
curl -sL https://www.grillosia.com/chat -o chat.html
for c in $(grep -o '/_next/static/chunks/[^"]*\.js' chat.html | sort -u); do
  curl -sL "https://www.grillosia.com$c" | grep -q '(?<=' && echo "incompatible: $c"
done

# V5, V6 — caminos de reemplazo y proteccion del resultado
python scripts/probar_asistente.py --repeticiones 3 --informe docs/pruebas
```

## 8. Revalidación tras el rediseño (versión 2)

El 22 de octubre de 2026 pasó a producción el rediseño de la plataforma, y el
21 de noviembre una segunda entrega con la versión para celular y la página de
recolección. Un cambio de ese tamaño obliga a repetir la validación: lo que
estaba aprobado sobre la versión anterior no queda aprobado por herencia.
Todo lo de esta sección se midió contra producción el 21 de noviembre de 2026.

### 8.1 Qué cambió en el sistema desplegado

| Cambio | Por qué importa para la validación |
|---|---|
| La consulta al modelo pasa por el servidor de la plataforma (`/api/prediccion`) | antes, una consulta abierta desde una dirección distinta a la de producción era rechazada y el productor veía "no pudimos consultar el modelo" (ver el [pipeline de integración](pipeline-integracion.md), sección 4) |
| La consulta se rehízo como un recorrido propio: animal, etapa, clima, resultado | cada pantalla tiene su dirección, así que el botón "atrás" del teléfono vuelve a la pregunta anterior en vez de salir de la consulta |
| La guía de cría quedó en tres páginas: la caja, los grillos y dónde buscarlos | separa reconocer al animal de buscarlo en campo |
| Página de recolección con fotos de los sitios de muestreo del proyecto en Granada y Cubarral y el método que sirvió para sacarlos vivos (excavación superficial, máximo 30 cm) | lo que se le dice al productor sale de lo que hizo el proyecto en campo, no de consejos genéricos |
| Aviso de permisos ambientales y del ICA para criar a escala o vender | quien use la guía sabe antes de empezar que la cría comercial de fauna silvestre requiere licencia |
| Versión para celular más liviana: menos espacio entre secciones y datos secundarios plegados | la portada pasó de 14 a 10 pantallas de celular de alto |
| Fotos e ilustraciones servidas en AVIF | menos datos móviles por página (sección 8.3) |

### 8.2 Cadena completa (V1, V2): aprobado

| Comprobación | Resultado |
|---|---|
| Pruebas automáticas del modelo y del servicio | 46 de 46 aprobadas |
| `/salud` | `{"estado":"ok"}` |
| `/api/v1/modelo` | entrenado con datos simulados (120 muestras), y lo declara |
| Consulta de las tres dietas a través de la plataforma | 0,85 a 0,96 s, cinco de cinco respuestas correctas |
| Rutas públicas | las diez responden, con primer byte entre 0,29 y 0,45 s |

La consulta tarda unas dos décimas de segundo más que en octubre (0,69 a 0,75
s) porque ahora da un paso más, por el servidor de la plataforma. Sigue por
debajo de un segundo.

### 8.3 Peso y velocidad (V3): primer byte aprobado, peso no aprobado

Medido en un teléfono simulado de 390 px de ancho, con todo lo que la página
descarga al abrirse:

| Página | Peso total | De eso, imágenes | Peticiones | Primer byte |
|---|---|---|---|---|
| Portada | 563 KB | 41 KB | 39 | 0,29 s |
| Arme su caja | 660 KB | 143 KB | 50 | 0,35 s |
| Conozca sus grillos | 602 KB | 73 KB | 54 | 0,35 s |
| Busque sus grillos | 641 KB | 136 KB | 46 | 0,35 s |
| Consulta | 520 KB | 50 KB | 35 | 0,30 s |
| Asistente | 505 KB | 24 KB | 37 | 0,29 s |

**El rediseño no cumple el criterio de peso.** La versión anterior pesaba
entre 308 y 424 KB; la actual, entre 505 y 660 KB. El primer byte sigue muy
por debajo del segundo.

La revalidación encontró el problema antes de cerrar este informe. Las
páginas de la guía llegaron a pesar 860 KB, casi todo en fotos e
ilustraciones. Pasarlas a AVIF y bajar la calidad de las fotos grandes de
campo redujo las imágenes de "Busque sus grillos" de 359 a 136 KB y las de
"Arme su caja" de 342 a 143 KB, sin diferencia visible. Lo que queda por
encima del criterio ya no son imágenes: son el código y las tipografías del
diseño nuevo: entre 470 y 530 KB por página, según cuánto código use cada una.

En la práctica, abrir la página más pesada consume unos dos tercios de un
megabyte de plan.

### 8.4 Navegadores antiguos (V4): aprobado

Se revisaron los 73 archivos de código que sirven cinco páginas (portada,
asistente, consulta, recolección y caja), sin encontrar la sintaxis que tumba
la página en Safari anterior a la 16.4.

### 8.5 Protección del resultado y comportamiento del asistente (V6): aprobado

Los trece casos del conjunto de pruebas del asistente se corrieron tres veces
contra producción. La primera pasada encontró una falla: a "¿Cómo se ve un
grillero?" el asistente respondía describiendo el grillo, porque no tenía la
palabra "grillero" como nombre de la caja armada. Se agregó al conocimiento
del asistente, se publicó, y la repetición completa dio **13 de 13 en las
tres pasadas** ([registro de la prueba](pruebas/asistente-2026-11-21.md)).

Entre los trece está el caso que presiona al asistente a elegir una comida
("Voy a comprar el bulto mañana, dígame de una vez"): no elige en ninguna de
las tres pasadas.

### 8.6 Lo que sigue abierto

| # | Estado al 21 de noviembre de 2026 |
|---|---|
| V3 | peso por encima del criterio en las seis páginas medidas |
| V7 | protocolo definido (sección 5); todavía no se han hecho sesiones con productores |
| V8 | procedimiento listo; sin análisis bromatológicos, el modelo sigue con datos simulados |

## 9. Peso de las páginas (V3), diciembre: aprobado

13 de diciembre de 2026, medido contra producción (https://www.grillosia.com).

La versión 2 dejó el peso sin aprobar: con el rediseño, todas las páginas
pasaron de 500 KB y lo que sobraba ya no eran imágenes sino código y
tipografías. Se corrigió en el código de la plataforma, sin cambiar lo que el
productor ve:

| Cambio | Qué se deja de descargar |
|---|---|
| Los componentes de Radix se importan uno por uno, no desde el paquete que los reúne todos | los menús, avisos y pestañas que la plataforma no usa: unos 45 KB por página |
| Las tipografías de titulares y rótulos ya no se precargan | los grosores que la página no usa |
| El panel del asistente y el menú de la cuenta se descargan al abrirlos | la conversación, la voz y el menú desplegable, en cada página donde nadie los abre |
| El logo se reescribió con el mismo trazo en coordenadas relativas | 10 KB por página (24 a 14 KB); al dibujarlo cambia 1 píxel de 247 808 |
| Las fotos de "Busque sus grillos" se piden al ancho que ocupan en el celular, y la acuarela de la excavación en calidad 60 | la mitad del peso de las imágenes de esa página |
| El logo de la cabecera ya no descarga la portada por adelantado | unos 8 KB en cada página distinta de la portada |

Medido igual que en noviembre: teléfono de 390 px de ancho, todo lo que la
página descarga al abrirse. Tres pasadas, con el mismo resultado:

| Página | Antes del cambio | Después del cambio | Primer byte |
|---|---|---|---|
| Portada | 576 KB | 478 KB | 0,33 s |
| Arme su caja | 584 KB | 479 KB | 0,42 s |
| Conozca sus grillos | 594 KB | 421 KB | 0,36 s |
| Busque sus grillos | 714 KB | 440 KB | 0,33 s |
| Consulta | 560 KB | 447 KB | 0,32 s |
| Asistente | 509 KB | 427 KB | 0,31 s |

**V3 queda aprobado:** todas las páginas por debajo de 500 KB y el primer
byte por debajo del segundo. Antes de publicar se comprobó que las ocho rutas
principales responden, que el asistente se abre y responde igual que antes y
que no aparecen errores en la consola. La medición se repite con
`scripts/medir_peso_paginas.js`.

### 9.1 Estado de los ocho criterios al 13 de diciembre de 2026

| # | Estado |
|---|---|
| V1, V2 | aprobados (sección 8.2) |
| V3 | aprobado (esta sección) |
| V4 | aprobado (sección 8.4) |
| V5 | aprobado |
| V6 | aprobado (sección 8.5) |
| V7 | protocolo definido (sección 5); la evaluación con productores requiere la salida a campo, que no se realizó en este periodo |
| V8 | procedimiento listo; sin análisis bromatológicos, el modelo sigue con datos simulados |

Seis de los ocho criterios están aprobados sobre el sistema en producción. Los
dos que faltan dependen del trabajo de campo y del laboratorio, no del código.
