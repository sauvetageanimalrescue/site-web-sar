import type { CatalogueFiches } from "./types";

export const FICHES_ES: CatalogueFiches = {
  "animal-autoroute": {
    titre: "Un animal en la autopista",
    resume: "Un animal en la autopista puede correr peligro y poner en riesgo a conductores y equipos de rescate. Aprende a avisar a las autoridades desde un lugar seguro.",
    intro: [
      "Un animal en la autopista o en el arcén puede estar herido, desorientado o intentando cruzar. Sin ponerte en peligro, fíjate en los detalles que puedas observar y avisa al servicio responsable de la vía. Las autoridades evaluarán cómo actuar según la ubicación, el tráfico y el comportamiento del animal. Nunca te detengas en los carriles ni en las rampas de acceso para acercarte.",
    ],
    contact: {
      titre: "A quién llamar",
      texte: "Para avisar de la presencia de un animal en la autopista o junto a ella, llama a Québec 511.",
      lignes: ["Ministère des Transports et de la Mobilité durable du Québec", "Québec 511 para informar de una situación peligrosa", "511, opción 2", "1-888-355-0511, opción 2", "Las 24 horas, todos los días"],
      actions: [
        { href: "tel:511", libelle: "Llamar a Québec 511", principal: true },
        { href: "tel:+18883550511", libelle: "1-888-355-0511" },
        { href: "tel:911", libelle: "En caso de peligro inmediato, llama al 911" },
      ],
    },
    faire: [
      "Indica el número de la vía y el sentido de circulación.",
      "Da el número de la salida, el punto kilométrico u otra referencia.",
      "Indica si está en un carril, en el arcén, en la mediana o al borde de la vía.",
      "Describe el tipo de animal, su tamaño aproximado, cuántos hay y su estado aparente sin acercarte.",
      "Indica la hora, la dirección en la que se mueve y los riesgos para el tráfico.",
      "Llama al 911 si hay peligro inmediato para las personas o si los vehículos frenan o dan volantazos.",
    ],
    eviter: [
      "Perseguir al animal o intentar capturarlo entre los vehículos.",
      "Invadir los carriles, improvisar una barrera o detenerte para observarlo o fotografiarlo.",
      "Volver a la calzada para completar la información o sacar una foto.",
      "Mover al animal si parece muerto. Que esté inmóvil no confirma que haya muerto.",
    ],
    appeler: [],
    sections: [
      { titre: "La intervención requiere coordinación", texte: [
        "Para intervenir junto a una autopista, Sauvetage Animal Rescue necesita la colaboración o, al menos, la autorización del Ministerio de Transportes o de la Sûreté du Québec. El tráfico exige coordinación antes de intentar una captura.",
        "Un aviso a nuestro equipo no garantiza un despliegue inmediato. Incluso con autorización, debemos evaluar las circunstancias de la intervención.",
      ] },
      { titre: "Grandes mamíferos, animales inmóviles y vías municipales", texte: [
        "El Gobierno de Quebec también recomienda llamar al 511 ante una situación peligrosa o inusual con un ciervo, un alce u otro gran mamífero. Observa los márgenes de la vía, respeta los límites de velocidad y, si la colisión es inminente, reduce la velocidad y frena progresivamente sin maniobras bruscas.",
        "Si el animal parece muerto, informa de su ubicación y estado aparente sin exponerte para comprobar si respira. En una calle municipal, consulta con tu municipio o con el servicio local de animales.",
      ] },
    ],
    sources: [
      { libelle: "Contacto y avisos al Ministerio de Transportes", href: "https://www.quebec.ca/gouvernement/ministeres-organismes/transports/coordonnees-structure/generales" },
      { libelle: "Conducir en presencia de grandes mamíferos", href: "https://www.quebec.ca/transports/circulation-securite-routiere/regles-conseils-vehicules/presence-grande-faune" },
      { libelle: "Restricciones para detenerse en la vía pública", href: "https://www.quebec.ca/transports/circulation-securite-routiere/regles-conseils-vehicules/arreter-vehicule-chemin-public" },
    ],
    question: "¿A quién llamar si hay un animal en la autopista?",
    reponse: "Llama a Québec 511, opción 2. Si hay peligro inmediato para las personas o el tráfico, llama al 911. No intentes capturar al animal ni te detengas en los carriles.",
  },
  "chat-dans-un-arbre": {
    titre: "Un gato está atrapado en un árbol",
    resume:
      "Cuánto esperar, por qué no baja solo y en qué momento hay que llamar.",
    intro: [
      "Es la llamada que más recibimos. Un gato sube sin dificultad porque sus garras se curvan hacia atrás y lo empujan hacia arriba. Esas mismas garras le impiden bajar de cabeza, y muchos gatos nunca aprendieron a bajar de espaldas.",
      "La creencia de que un gato siempre acaba bajando solo es falsa. Un gato asustado se queda paralizado, sube aún más al menor ruido y puede pasar varios días encaramado sin beber.",
    ],
    faire: [
      "Anote la hora a la que lo vio subir: es la primera pregunta que le harán.",
      "Aleje a los perros, los niños y los curiosos del pie del árbol.",
      "Deje su comida habitual y un cuenco de agua al pie del árbol, luego retírese y observe desde lejos.",
      "Háblele con calma, sin gritar su nombre repetidamente.",
      "Tome una foto desde lejos que muestre la altura y la rama donde está.",
      "Si cae la noche y no se ha movido en doce horas, llame.",
    ],
    eviter: [
      "Subir usted mismo al árbol o apoyar una escalera: la mayoría de las lesiones graves en estas situaciones les ocurren a personas, no a gatos.",
      "Sacudir la rama o rociarla con la manguera: subirá más alto.",
      "Dejar un perro al pie del árbol esperando que baje.",
      "Llamar a los bomberos: no tienen ni el mandato ni el equipo para esto.",
      "Esperar más de veinticuatro horas, sobre todo con frío o con calor extremo.",
    ],
    appeler: [
      "El gato lleva más de veinticuatro horas encaramado.",
      "Está visiblemente herido, o cuelga de una pata atrapada en una horquilla.",
      "Maúlla sin parar, señal de deshidratación o agotamiento.",
      "La temperatura baja de cero o supera los treinta grados.",
      "Subió a un árbol cercano a una línea eléctrica o a una carretera.",
    ],
    sections: [
      {
        titre: "Cómo se desarrolla nuestra intervención",
        texte: [
          "Un rescatista formado en trabajo en altura instala un sistema de cuerdas independiente del árbol cuando es posible, sube despacio para no provocar la huida y asegura al gato en una bolsa de captura o un transportín flexible antes de bajar. La operación dura de treinta minutos a dos horas según la altura, la especie de árbol y el carácter del gato.",
          "Una vez en el suelo, se examina al animal por encima. Si está deshidratado o herido, se traslada a una clínica o refugio asociado.",
        ],
      },
    ],
    question: "¿Un gato siempre acaba bajando solo de un árbol?",
    reponse:
      "No. Las garras de un gato se curvan hacia atrás: le ayudan a subir pero le impiden bajar de cabeza. Un gato asustado puede pasar días encaramado sin beber. Pasadas veinticuatro horas, o antes con frío o calor extremos, hay que pedir ayuda.",
  },

  "chatons-errants": {
    titre: "He encontrado gatitos en la calle",
    resume:
      "La madre puede estar a pocos metros. Cómo saber si son realmente huérfanos antes de moverlos.",
    intro: [
      "Cada primavera y cada verano, personas de buena fe recogen camadas enteras de gatitos que no estaban abandonados. Una gata callejera traslada a sus crías, se va a cazar durante horas y vuelve. Un gatito separado de su madre pierde a su mejor cuidadora.",
      "Lo primero que hay que hacer no es cogerlos, sino observar.",
    ],
    faire: [
      "Observe a distancia durante al menos cuatro a seis horas, y desde más lejos de lo que cree necesario: la madre no volverá si le ve.",
      "Fíjese si los gatitos están limpios, redondos y tranquilos: es señal de una madre activa.",
      "Espolvoree un poco de harina alrededor del nido: las huellas le dirán si ha vuelto.",
      "Protéjalos de la lluvia y del sol directo sin sacarlos de la zona.",
      "Si están sucios, delgados, fríos al tacto o lloran sin parar, actúe de inmediato.",
    ],
    eviter: [
      "Darles leche de vaca: los gatitos no la digieren y provoca diarreas mortales.",
      "Alimentar a un gatito frío: un gatito con la temperatura baja no digiere y puede morir por la toma.",
      "Repartir la camada entre varios hogares.",
      "Manipularlos mucho rato si la madre sigue en la zona.",
      "Esperar al otoño pensando que se apañarán: la mortalidad de los gatitos callejeros en el primer invierno es altísima.",
    ],
    appeler: [
      "Los gatitos están fríos, mojados, heridos o cubiertos de moscas.",
      "La madre está visiblemente muerta o herida.",
      "No hay rastro de la madre tras seis horas de observación.",
      "El nido está bajo el capó de un coche, en un motor, o en un lugar que va a ser destruido.",
      "Hay una colonia de gatos sin dueño en la zona y la situación se repite.",
    ],
    sections: [
      {
        titre: "Calentar antes de alimentar",
        texte: [
          "Si tiene que hacerse cargo de unos gatitos, la regla es sencilla: primero se calienta, después se alimenta. Basta una botella de agua caliente envuelta en una toalla, dentro de una caja. El gatito debe poder alejarse de la fuente de calor si tiene demasiado.",
          "La comida nunca es leche de vaca. Una clínica o un refugio le facilitará leche maternizada para gatitos y le enseñará la técnica del biberón, que se hace boca abajo y nunca boca arriba.",
        ],
      },
      {
        titre: "El fondo del problema",
        texte: [
          "Una gata sin esterilizar puede tener dos o tres camadas al año. Esterilizar a una sola hembra callejera evita decenas de nacimientos en la calle. Si alimenta a un gato sin dueño, la esterilización es lo más útil que puede hacer.",
        ],
      },
    ],
    question: "¿Hay que recoger a los gatitos encontrados en la calle?",
    reponse:
      "No de inmediato. Observe a distancia durante cuatro a seis horas: la madre suele irse a cazar y vuelve. Unos gatitos limpios, redondos y tranquilos tienen una madre activa. Intervenga enseguida si están fríos, sucios, heridos o lloran sin parar.",
  },

  "raton-laveur-dans-le-grenier": {
    titre: "Un mapache se ha instalado en mi desván",
    resume:
      "Por qué nunca hay que tapar el agujero antes de estar seguro de que no hay crías dentro.",
    intro: [
      "Una hembra de mapache busca un lugar seco, oscuro y elevado para parir, entre marzo y junio. Un desván, un hueco bajo el tejado o una chimenea sin sombrerete son exactamente lo que busca.",
      "El error más caro es tapar la abertura en cuanto se oye ruido. Si la madre ha salido a buscar comida, destrozará el tejado para llegar hasta sus crías, y si está dentro, habrá emparedado a toda una familia.",
    ],
    faire: [
      "Fíjese a qué hora del día oye ruido: los chillidos agudos a finales del invierno o en primavera casi siempre indican crías.",
      "Localice la abertura desde fuera, normalmente en el alero, la ventilación del tejado o la chimenea.",
      "Encienda una luz potente y deje una radio hablada encendida en el desván: el ruido y la luz vuelven el lugar poco atractivo.",
      "Espere a que la familia se marche sola, lo que lleva unas semanas una vez las crías son suficientemente grandes.",
      "Solo entonces repare y enrejille todas las aberturas.",
    ],
    eviter: [
      "Tapar el agujero antes de estar seguro de que no hay nadie dentro.",
      "Usar veneno: el animal irá a morir dentro de un muro inaccesible.",
      "Atrapar y soltar muy lejos: en Quebec el traslado de fauna está regulado, y una madre trasladada deja morir a sus crías.",
      "Subir usted mismo a un tejado inclinado para inspeccionar.",
      "Acercarse a un mapache que no huye, sobre todo si se tambalea o babea.",
    ],
    appeler: [
      "Un mapache ha caído en un muro, una chimenea o un conducto y no puede salir.",
      "Ha encontrado crías sin la madre.",
      "El animal está herido, desorientado, activo a plena luz del día y sin miedo.",
      "Ha habido contacto entre el animal y una persona o una mascota.",
    ],
    sections: [
      {
        titre: "Un mapache de día no está necesariamente enfermo",
        texte: [
          "Al contrario de lo que se cree, ver un mapache de día no es en sí una señal de rabia. Una madre lactante sale a buscar comida a cualquier hora. Lo preocupante es un animal que se tambalea, da vueltas, babea mucho, parece paralizado de una pata o no muestra ningún miedo al acercarse.",
          "En caso de contacto o mordedura, lave la herida abundantemente con agua y jabón durante quince minutos y contacte con Info-Santé en el 811 sin esperar.",
        ],
      },
    ],
    question: "¿Qué hago si un mapache vive en mi desván con crías?",
    reponse:
      "No tape la abertura. Vuelva el lugar inhóspito con luz potente y una radio, y espere a que la madre traslade ella misma a sus crías. Selle y enrejille solo cuando la familia se haya marchado, o la madre destrozará el tejado para volver.",
  },

  "oiseau-blesse": {
    titre: "He encontrado un ave herida",
    resume:
      "El gesto que la salva cabe en una caja de cartón y una habitación oscura y silenciosa.",
    intro: [
      "Un ave silvestre es una presa. Ser manipulada por un humano equivale para ella a ser capturada por un depredador, y el estrés por sí solo puede matarla aunque no tenga heridas aparentes.",
      "Dos causas se repiten constantemente: el choque contra una ventana y el ataque de un gato. En el segundo caso la urgencia es real aunque el ave parezca intacta: la saliva del gato contiene bacterias que matan a un ave en menos de cuarenta y ocho horas sin tratamiento.",
    ],
    faire: [
      "Prepare una caja de cartón con agujeros de ventilación, forrada con un paño sin lazos ni hilos sueltos.",
      "Acérquese con calma, cubra al ave con una toalla para taparle la vista y cójala con suavidad manteniendo las alas pegadas al cuerpo.",
      "Ponga la caja en una habitación oscura, silenciosa y templada, lejos de mascotas y niños.",
      "Déjela descansar sin abrir la caja cada cinco minutos.",
      "Si el ave chocó contra una ventana y solo está aturdida, puede irse sola tras una o dos horas de descanso en calma.",
    ],
    eviter: [
      "Darle agua o comida: un ave debilitada aspira el líquido a los pulmones y se ahoga.",
      "Meterla en una jaula de barrotes: estropeará su plumaje y sus alas.",
      "Quedársela varios días para amansarla: es ilegal y reduce sus posibilidades de volver a la vida silvestre.",
      "Manipular con las manos desnudas un ave rapaz: las garras, no el pico, son el arma.",
      "Soltarla justo después de un ataque de gato, aunque parezca estar bien.",
    ],
    appeler: [
      "El ave fue atrapada por un gato o un perro, aunque no tenga heridas visibles.",
      "Un ala cuelga, una pata está rota, o hay sangre.",
      "No levanta el vuelo tras dos horas de descanso en calma.",
      "Se trata de un ave rapaz, una garza o un ave acuática grande.",
      "El ave está atrapada en una red, un sedal, una cola o una reja.",
    ],
    sections: [
      {
        titre: "Un polluelo en el suelo no siempre está en peligro",
        texte: [
          "En junio, muchos polluelos dejan el nido antes de saber volar. Pasan varios días en el suelo, saltando entre la hierba, mientras sus padres siguen alimentándolos. Un polluelo emplumado, despierto y que se desplaza debe dejarse tranquilo: basta con alejar a los gatos y ponerlo en un arbusto cercano si está en una acera.",
          "Un polluelo desnudo o cubierto de plumón, caído de un nido visible, puede devolverse a ese nido. Al contrario de la creencia popular, las aves no abandonan a sus crías por el olor humano.",
        ],
      },
    ],
    question: "¿Qué hago con un ave atrapada por un gato que parece ilesa?",
    reponse:
      "Hay que llevarla a tratar sin esperar. La saliva del gato contiene bacterias que provocan una infección mortal en menos de cuarenta y ocho horas, incluso sin herida visible. Métala en una caja de cartón en un lugar tranquilo y contacte con un servicio de rescate o un centro de recuperación.",
  },

  "canetons-dans-une-grille-degout": {
    titre: "Unos patitos han caído en una alcantarilla",
    resume:
      "Una situación clásica de primavera y una carrera contra el reloj mientras la madre espera al lado.",
    intro: [
      "Cada primavera, los ánades reales anidan en patios, estacionamientos o medianas, a veces lejos de cualquier punto de agua. Cuando la camada sigue a su madre hacia el agua, las rejillas de alcantarilla son la trampa más mortífera del recorrido.",
      "La buena noticia: la madre casi siempre se queda cerca, a veces durante horas. Mientras esté ahí, la reunificación es posible, y es con diferencia el mejor desenlace.",
    ],
    faire: [
      "Localice a la madre y no la espante: sin ella, los patitos tendrán que criarse en un centro de recuperación.",
      "Cuente los patitos que ve u oye en la alcantarilla.",
      "Corte el tráfico alrededor de la rejilla si puede hacerlo con seguridad.",
      "Llame enseguida: cada hora cuenta, y el agua puede subir si llueve.",
      "Quédese en el lugar hasta que llegue el equipo para no perder de vista a la madre.",
    ],
    eviter: [
      "Levantar solo una rejilla de alcantarilla: suelen pesar más de treinta kilos y pueden aplastar una mano.",
      "Bajar a un sumidero: son espacios confinados, a veces sin oxígeno respirable.",
      "Espantar a la madre para despejar la zona.",
      "Llevarse los patitos pensando criarlos en casa: es ilegal y su supervivencia se desploma.",
    ],
    appeler: [
      "En cuanto vea la caída, sin esperar.",
      "Si los patitos están en un sumidero, un estanque, una piscina o detrás de una valla.",
      "Si la madre ha sido atropellada.",
      "Si una camada está cruzando una vía rápida.",
    ],
    sections: [
      {
        titre: "Cómo termina este tipo de intervención",
        texte: [
          "Un equipo abre la rejilla con la herramienta adecuada, recoge los patitos con un salabre y los deja en una caja abierta a unos metros de la madre. En la gran mayoría de los casos, ella los llama y la familia se marcha junta hacia el agua. Es el tipo de llamada que acaba bien.",
        ],
      },
    ],
    question: "¿A quién llamo si unos patitos caen en una alcantarilla?",
    reponse:
      "Llame sin esperar a un servicio de rescate animal equipado para abrir una rejilla y trabajar en espacios confinados. No levante la rejilla usted mismo y sobre todo no espante a la madre: mientras esté cerca, los patitos pueden devolvérsele y marcharse con ella.",
  },

  "chauve-souris-dans-la-maison": {
    titre: "Un murciélago ha entrado en casa",
    resume:
      "Una especie protegida, un riesgo sanitario real y un procedimiento preciso que seguir.",
    intro: [
      "Los murciélagos de Quebec son insectívoros, útiles y están en fuerte declive. Varias especies están amenazadas, sobre todo por el síndrome de la nariz blanca. No atacan a las personas ni se enganchan en el pelo.",
      "Dicho esto, el murciélago es uno de los pocos animales de Quebec en los que la rabia sigue presente. La norma sanitaria es estricta: en cuanto haya posibilidad de contacto, aunque no se haya sentido ninguna mordedura, el animal no debe soltarse antes del dictamen de las autoridades sanitarias.",
    ],
    faire: [
      "Saque a las personas y las mascotas de la habitación y cierre la puerta.",
      "Apague la luz y abra de par en par una ventana o puerta al exterior: a menudo saldrá solo.",
      "Si se posa, cúbralo con una caja, deslice un cartón rígido por debajo y manténgala cerrada.",
      "Use guantes gruesos, nunca las manos desnudas.",
      "Compruebe si alguien dormía en la habitación, o si había un niño pequeño: en ese caso se considera que ha podido haber contacto.",
    ],
    eviter: [
      "Tocarlo con las manos desnudas.",
      "Matarlo o aplastarlo: además de ser especies protegidas, un cráneo dañado impide el análisis de la rabia.",
      "Soltarlo de inmediato si es posible que haya habido contacto humano.",
      "Sellar una colonia en un desván entre junio y agosto: las crías aún no vuelan y morirían dentro.",
    ],
    appeler: [
      "Alguien ha sido mordido o arañado, o se ha despertado en la misma habitación que el murciélago.",
      "Una mascota ha tenido contacto con él.",
      "El animal está visiblemente herido o en el suelo a plena luz del día.",
      "Se ha instalado una colonia en un desván o un muro.",
    ],
    sections: [
      {
        titre: "En caso de contacto",
        texte: [
          "Lave la zona con agua y jabón durante quince minutos y contacte con Info-Santé en el 811. El tratamiento preventivo contra la rabia es muy eficaz, pero debe empezarse rápido. Guarde el animal a salvo en un recipiente cerrado: las autoridades decidirán si debe analizarse.",
        ],
      },
    ],
    question: "¿Qué hago si un murciélago entra en casa?",
    reponse:
      "Aísle la habitación, apague la luz y abra una ventana para que salga solo. No lo toque nunca con las manos desnudas. Si alguien ha tenido contacto con él, o ha dormido en la misma habitación, no lo suelte: guárdelo en un recipiente cerrado y llame a Info-Santé al 811.",
  },
};
