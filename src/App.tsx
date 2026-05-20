import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  Shield, 
  Zap, 
  Wrench, 
  Phone, 
  MapPin, 
  Mail, 
  FileText, 
  Plus, 
  Minus, 
  Trash2, 
  Clock, 
  Activity, 
  CheckCircle, 
  AlertTriangle, 
  Send, 
  HelpCircle, 
  RefreshCw, 
  ChevronRight, 
  Menu, 
  X, 
  ArrowRight, 
  Sparkles, 
  Calculator, 
  Award, 
  Terminal, 
  Check,
  Star,
  Download,
  Building,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// ==========================================
// TYPE DEFINITIONS & TECHNICAL METADATA
// ==========================================

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface EstimatorItem {
  id: string;
  category: "electronica" | "electricidad" | "mecanica";
  name: string;
  unit: string;
  basePrice: number; // in PEN (S/.)
  description: string;
  details: string;
  normReference?: string;
  quantifiable: boolean;
  defaultQty?: number;
  qtyMultiplierLabel?: string;
}

interface SelectedEstimatorItem {
  item: EstimatorItem;
  quantity: number;
  specValue?: number; // e.g. Ohms for Grounding, Watts for motors, Channels for CCTV
}

interface Testimonial {
  company: string;
  clientName: string;
  role: string;
  location: string;
  rating: number;
  comment: string;
  serviceType: string;
}

// ==========================================
// STATIC CONSTANTS
// ==========================================

const WHATSAPP_NUMBER = "+51926892342";
const APP_EMAIL = "contacto@ingesam.com";
const APP_PHONE = "+51 926 892 342";
const APP_ADDRESS = "Calle Los Duraznos 345, Santiago de Surco, Lima - Perú";

const PAIN_POINTS = [
  {
    id: "indeci-well",
    title: "Licencia de Funcionamiento Bloqueada por INDECI",
    problem: "Defensa Civil exige el Protocolo de Pozo a Tierra firmado por ingeniero calificado con resistencia inferior a 15 Ohms, o la habilitación contra incendios bajo norma NFPA.",
    solution: "Ejecutamos medición instantánea, mantenimiento preventivo con dosis químicas de gel conductivo, y emitimos el Protocolo de Puesta a Tierra firmado por Ingeniero CIP colegiado y habilitado en 24 horas hábiles.",
    icon: Award,
    badge: "Crítico para Negocios",
    category: "electricidad"
  },
  {
    id: "pump-fail",
    title: "Pérdida de Presión de Agua en Edificio o Industria",
    problem: "La electrobomba trabaja de manera constante en el sótano, hace ruidos de rodamiento desgastados, no llena el pozo elevado eficazmente y genera elevadas cifras de consumo eléctrico.",
    solution: "Suministramos mantenimiento correctivo electromecánico, rebobinado de motor de alta temperatura con clase de aislamiento F/H, cambio de sellos mecánicos y balanceo dinámico de impulsores.",
    icon: Wrench,
    badge: "Mantenimiento Industrial",
    category: "mecanica"
  },
  {
    id: "fence-short",
    title: "Falsas Alarmas o Pérdida de Voltaje en Cerco Eléctrico",
    problem: "Por acumulación de vegetación, aisladores rotos o mala tensión del cable, el cerco suena aleatoriamente alarmando a los vecinos o baja de los 10,000 Voltios de descarga disuasiva obligatorios.",
    solution: "Efectuamos el tensado de líneas de acero galvanizado con templadores de alta presión, reinstalamos aisladores con protección UV y calibramos el energizador con voltímetros de pulso especiales.",
    icon: Zap,
    badge: "Seguridad Perimetral",
    category: "electronica"
  }
];

const SERVICES_DATA = {
  electronica: {
    title: "Ingeniería de Sistemas Electrónicos",
    subtitle: "Protección inteligente, domótica residencial y automatización industrial del siglo XXI.",
    description: "Diseño e integración de sistemas de monitoreo avanzados, sensores de precisión y telecomunicaciones homologadas.",
    stats: [
      { label: "Tiempo de Respuesta Monitoreo", value: "< 2 seg" },
      { label: "Cámaras con IA Instaladas", value: "+1,200 uds" },
      { label: "Marcas con Soporte Oficial", value: "Paradox, Bosch, Hikvision, Dahua" }
    ],
    items: [
      {
        title: "Sistemas Integrados de Alarma",
        points: ["Centrales de alarma cableadas e inalámbricas integradas a aplicativos de pánico.", "Sensores de movimiento inmunes a mascotas de hasta 35kg.", "Botones de pánico fijos y móviles de enlace de alta frecuencia."]
      },
      {
        title: "Sistemas de Videovigilancia (CCTV IP & Térmico)",
        points: ["Cámaras IP 4K de alto rango dinámico con analíticas de cruce de línea y conteo.", "Sistemas NVR con grabación centralizada en discos duros de nivel Enterprise (WD Purple).", "Monitoreo remoto 24/7 certificado desde plataforma móvil."]
      },
      {
        title: "Automatización & Domótica Industrial/Residencial",
        points: ["Control inteligente de accesos con chapas biométricas de alta seguridad.", "Sensores automáticos de flujo, gas inflamable y fugas hídricas.", "Interconexión y control unificado mediante protocolos KNX o inalámbricos seguros."]
      }
    ]
  },
  electricidad: {
    title: "Electricidad & Seguridad Normada",
    subtitle: "Instalaciones eléctricas industriales, sistemas de alarma contra incendios y protección a tierra.",
    description: "Cumplimiento estricto del Código Nacional de Electricidad (CNE) de Perú, normas internacionales NFPA y exigencias de INDECI.",
    stats: [
      { label: "Resistencia Promedio Lograda en Pozos", value: "< 5 Ohms" },
      { label: "Ingenieros Colegiados Residentes", value: "3 Especialistas" },
      { label: "Proyectos Certificados INDECI", value: "+450 locales" }
    ],
    items: [
      {
        title: "Sistemas de Alarma Contra Incendios (Certificado NFPA 72)",
        points: ["Estaciones manuales de rotura y sirenas estroboscópicas de alta frecuencia para evacuación.", "Detectores de humo fotoeléctricos inteligentes direccionables y convencionales.", "Paneles de control central (FACP) homologados para múltiples zonas de seguridad."]
      },
      {
        title: "Construcción y de Mantenimiento de Pozos a Tierra",
        points: ["Excavación y remoción metálica, colocación de varillas de cobre electrolítico de 3/4\".", "Tratamiento orgánico de tierra con bentonita sódica y sales gel conductivas de retención.", "Emisión inmediata de Protocolo de Pruebas firmado por Ingeniero Electricista CIP habilitado."]
      },
      {
        title: "Tableros Eléctricos & Cercamientos Perimétricos",
        points: ["Montaje de tableros de distribución, fuerza y control, con llaves diferenciales de alta sensibilidad.", "Cableado estructurado de fuerza trifásica para maquinarias, prensas y motores.", "Cercos eléctricos con energizadores homologados de 12,000V con certificación internacional IEC."]
      }
    ]
  },
  mecanica: {
    title: "Electromecánica & Suministro Hídrico",
    subtitle: "Mantenimiento pesado de motores, sistemas hidráulicos bajo presión constante y pozos elevados.",
    description: "Garantizamos la continuidad operativa de la distribución de fluidos en comunidades, edificios multifamiliares e industrias manufactureras.",
    stats: [
      { label: "Mantenimiento Predictivo Preventivo", value: "+180 edificios" },
      { label: "Potencia Máxima de Motores Atendida", value: "150 HP" },
      { label: "Respuesta Urgente ante Inundaciones", value: "< 45 min" }
    ],
    items: [
      {
        title: "Instalación y Rebobinado de Electrobombas",
        points: ["Mantenimiento electromecánico completo, barnizado secado al horno clase F/H.", "Ajuste de tolerancias axiales, reemplazo de rodamientos SKF/FAG y rectificación de eje de rotor.", "Calibración de sistemas de presión constante con variadores de frecuencia de última generación para ahorro del 40% de energía."]
      },
      {
        title: "Sistemas Hidráulicos & Cisternas de Agua",
        points: ["Limpieza, desinfección química certificada de cisternas de agua potable y pozos elevados.", "Implementación y mantenimiento de tanques hidroneumáticos, cambio de membranas elásticas de EPDM.", "Mantenimiento preventivo de tableros de control de alternadores de bombas y alarmas de nivel."]
      },
      {
        title: "Servicios de Mantenimiento Industrial & Metalmecánica",
        points: ["Servicios de tornería de precisión para engranajes, uniones mecánicas y poleas.", "Soldadura especial eléctrica, MIG/TIG de alta resistencia en aceros estructurales e inoxidables.", "Diseño y montaje de estructuras de soporte para pozos elevados y ductos industriales."]
      }
    ]
  }
};

const ESTIMATE_CATALOG: EstimatorItem[] = [
  // Electrónica
  {
    id: "cctv-ip-4",
    category: "electronica",
    name: "Sistema CCTV IP (4 Cámaras 4K + NVR)",
    unit: "kit",
    basePrice: 1850,
    description: "Incluye grabador NVR de 4 canales, disco duro enterprise de 2TB, 4 cámaras IP domo exterior de 8MP con visión nocturna, cableado de red de cobre certificado y configuración app móvil.",
    details: "Instalación profesional con canalización de alta resistencia.",
    quantifiable: true,
    defaultQty: 1
  },
  {
    id: "alarm-robo",
    category: "electronica",
    name: "Sistema de Alarma Anti-Robo Paradox",
    unit: "sistema",
    basePrice: 1250,
    description: "Panel central Paradox, teclado LED, sirena de 30W, batería de respaldo 12V 7Ah, transceptor inalámbrico, 3 sensores de movimiento y 2 contactos magnéticos perimetrales.",
    details: "Autonomía de baterías de hasta 48 horas ante cortes eléctricos deliberados.",
    quantifiable: true,
    defaultQty: 1
  },
  {
    id: "automatizacion-puerta",
    category: "electronica",
    name: "Kit de Automatización Motorizado para Portón",
    unit: "kit",
    basePrice: 1400,
    description: "Motor eléctrico de alto tránsito (corredizo o batiente) marca BFT o Liftmaster, cremalleras de acero templado, receptor y 2 controles remotos inalámbricos configurados.",
    details: "Adecuado para portones de residencial e industria ligera.",
    quantifiable: true,
    defaultQty: 1
  },
  
  // Electricidad
  {
    id: "pozo-a-tierra-nuevo",
    category: "electricidad",
    name: "Construcción de Pozo a Tierra Nuevo Completo",
    unit: "pozo",
    basePrice: 2100,
    description: "Excavación de pozo de 2.4m de profundidad, cambio de suelo orgánico, varilla de cobre electrolítico de 3/4\" pura, dosis gel bentonítico de baja resistencia, caja de registro de concreto, conector de bronce de servicio pesado y caja de inspección.",
    details: "Entrega Garantizada con resistencia menor a 15 Ohms acordes al Código Nacional de Electricidad.",
    normReference: "Protocolo de Pruebas firmado por Ing. Electricista Colegiado CIP incluído.",
    quantifiable: true,
    defaultQty: 1
  },
  {
    id: "pozo-mantenimiento",
    category: "electricidad",
    name: "Mantenimiento Reactivo Gel de Pozo a Tierra Existente",
    unit: "servicio",
    basePrice: 550,
    description: "Limpieza interna de sulfatación en bornes de conexión, remoción de primeros 50cm de tierra seca, lavado de óxidos, reactivación del electrodo de cobre con dósis doble de electrolito químico de absorción lenta y compactado.",
    details: "Indicado para pozos cuya medición ha subido por encima de los 15 o 25 Ohms.",
    normReference: "Incluye emisión de protocolo oficial con duración anual de cumplimiento INDECI.",
    quantifiable: true,
    defaultQty: 1
  },
  {
    id: "cerco-electrico-metro",
    category: "electricidad",
    name: "Cercado Eléctrico Perimetral de 6 Líneas",
    unit: "metro lineal",
    basePrice: 38,
    description: "Suministro e instalación de postes perimetrales de acero templado con 6 aisladores templadores UV, alambre de acero de 2.5mm con triple galvanizado, resortes inoxidables de tensión continua.",
    details: "No incluye el energizador de alto voltaje, el cual se adiciona por separado.",
    normReference: "Exige una altura de seguridad perimetral de suelo a línea base de 2.40 metros mínimos según reglamento.",
    quantifiable: true,
    defaultQty: 30,
    qtyMultiplierLabel: "Metros de perímetro"
  },
  {
    id: "energizador-alto-voltaje",
    category: "electricidad",
    name: "Energizador Certificado con Alarma de 12KV",
    unit: "unidad",
    basePrice: 850,
    description: "Energizador certificado marca JFL o Hagroy con control a distancia, batería de respaldo sellada, sirena náutica de 30W de largo alcance y puesta a tierra auxiliar exclusiva de protección para el equipo.",
    details: "Conexión a panel central de alarmas para aviso a celular opcional.",
    quantifiable: true,
    defaultQty: 1
  },
  {
    id: "alarma-incendio-nfpa",
    category: "electricidad",
    name: "Detección de Incendio (Panel + Detectores + Alarma)",
    unit: "sistema",
    basePrice: 1950,
    description: "Central contra incendio de 4 zonas convencional, batería de respaldo, 1 estación manual de jalado doble acción, 1 sirena estroboscópica regulada 24V y 4 detectores de humo fotoeléctricos homologados.",
    details: "Adecuado para locales comerciales medianos, almacenes y oficinas administrativas.",
    normReference: "Conforme con las especificaciones INDECI y Norma NFPA 72 d-2022.",
    quantifiable: true,
    defaultQty: 1
  },

  // Mecánica
  {
    id: "bomba-mantenimiento-hp",
    category: "mecanica",
    name: "Mantenimiento Preventivo de Electrobomba de Agua",
    unit: "servicio",
    basePrice: 650,
    description: "Desmontaje general del cabezal de bombeo, limpieza extrema de depósitos calcáreos de agua dura, reemplazo de rodamientos de alta velocidad, recambio de empaquetadura y sello mecánico del motor.",
    details: "Mantenimiento para bomba monofásica o trifásica convencional de hasta 3 HP. Incrementa la presión hídrica del condominio u oficina.",
    quantifiable: true,
    defaultQty: 2,
    qtyMultiplierLabel: "Número de bombas"
  },
  {
    id: "pozo-elevado-limpieza",
    category: "mecanica",
    name: "Lavado y Desinfección Química de Pozo Elevado y Cisterna",
    unit: "servicio",
    basePrice: 750,
    description: "Vaciado controlado, hidrolavado a presión de lodos y bio-film bacteriano en paredes, techo y piso. Aplicación de desinfectante de unción de cloro estabilizado al 15% y posterior enjuague estéril de seguridad.",
    details: "Procedimiento exigido semestralmente por el Ministerio de Salud (MINSA / DIGESA) para edificaciones públicas y corporativas.",
    normReference: "Se emite Certificado de Desinfección Hídrica con validez de 6 meses.",
    quantifiable: true,
    defaultQty: 1
  }
];

const DIAGNOSTIC_STEPS = {
  tablero: {
    title: "Averías en Tablero Eléctrico / Energía",
    icon: Zap,
    steps: [
      {
        id: "tab1",
        question: "¿Se ha apagado parcial o totalmente la luz y nota que la llave general o el interruptor diferencial principal ('ID') ha saltado hacia abajo?",
        options: [
          { label: "Sí, el Diferencial ha saltado", nextStep: "tab2_diff" },
          { label: "Sí, saltó la Llave Termomagnética (llave de mayor amperaje)", nextStep: "tab2_term" },
          { label: "No, la llave está arriba pero sigo sin tener energía eléctrica", nextStep: "tab_no_key" }
        ]
      },
      {
        id: "tab2_diff",
        question: "El salto del diferencial indica una Fuga de Corriente a tierra. Esto suele ocurrir por humedad extrema, cables pelados o un electrodoméstico defectuoso. ¿Tiene alguna terma de ducha, cocina de alto consumo o bomba húmeda conectada?",
        options: [
          { label: "Sí, tengo terma o electrobomba prendida", nextStep: "tab3_wet_leak" },
          { label: "No, no hay electrodomésticos especiales mojados", nextStep: "tab3_cable_leak" }
        ]
      },
      {
        id: "tab3_wet_leak",
        conclusion: {
          level: "Rojo",
          diagnosis: "Fuga de Corriente Severa por Aislamiento Dañado en Resistencia.",
          advice: "Desconecte el enchufe de la terma o la llave termomagnética exclusiva de la electrobomba. Vuelva a levantar el interruptor diferencial. Si la luz retorna, ha localizado el artefacto averiado. NO intente usarlo sin mantenimiento de sellos o resistencias de cobre pues corre alto riesgo de choque eléctrico letal. Llame a INGESAM de inmediato para un rebobinado o cambio de resistencia.",
          actionText: "Solicitar Inspección de Fuga a INGESAM"
        }
      },
      {
        id: "tab3_cable_leak",
        conclusion: {
          level: "Rojo",
          diagnosis: "Fuga interna de corriente en pared o conductores sobrecalentados.",
          advice: "Un diferencial que salta constantemente sin electrodomésticos conectados evidencia un cortocircuito a mampostería debido a sobrecarga climatizada o cables envejecidos. Recomendamos una prueba de aislamiento de cables en megóhms por un ingeniero electricista. Evite tocar las cajas de paso. INGESAM realiza cableado normado libre de halógenos y balanceo de fases.",
          actionText: "Agendar Megado de Cables"
        }
      },
      {
        id: "tab2_term",
        question: "Un salto termomagnético indica una Sobrecarga de Amperaje (muchos aparatos jalando energía a la vez) o un Cortocircuito Franco. ¿Sintió olor a plástico quemado o chispazo en algún tomacorriente?",
        options: [
          { label: "Sí, hubo chispazo u olor a quemado notable", nextStep: "tab3_short" },
          { label: "No, simplemente saltó de la nada al prender un artefacto normal", nextStep: "tab3_overload" }
        ]
      },
      {
        id: "tab3_short",
        conclusion: {
          level: "Rojo",
          diagnosis: "Cortocircuito Activo / Conexión carbonizada.",
          advice: "Existe un empalme quemado o un enchufe derretido. La carbonización genera caminos conductivos que pueden originar un fuego. Deje la llave abajo y no intente encenderla. Es prioritario que un especialista reemplace la llave y sisee el tramo dañado bajo la normativa del Código Nacional de Electricidad.",
          actionText: "Urgencia Técnica por Cortocircuito"
        }
      },
      {
        id: "tab3_overload",
        conclusion: {
          level: "Amarillo",
          diagnosis: "Sobrecarga de circuito de distribución o llave subdimensionada.",
          advice: "La llave ha superado su capacidad nominal de corriente. Al encender equipos como microondas o hervidores, el material bi-metálico interno de la llave se dilata por calor y corta para proteger el cable de que se incendie dentro de la tubería PVC. Se requiere independizar circuitos en el tablero o ampliar el amperaje recalculando el grosor del cable (AWG).",
          actionText: "Recalcular Carga del Tablero con INGESAM"
        }
      },
      {
        id: "tab_no_key",
        conclusion: {
          level: "Verde",
          diagnosis: "Falla de suministro externo o acometida principal suelta.",
          advice: "Si las llaves están levantadas y no cuenta con energía, compruebe si los interruptores exteriores de la calle (del medidor de Enel/Luz del Sur) han saltado. Si todos están correctos, comuníquese con su distribuidora local. Si la falla es solo interna de su condominio, una barra de borneras en la barra distribuidora del tablero general podría estar floja por efecto térmico. Requiere ajuste mecánico.",
          actionText: "Pedir Revisión de Borneras"
        }
      }
    ]
  },
  bomba: {
    title: "Averías en Electrobomba de Agua / Hidráulica",
    icon: Wrench,
    steps: [
      {
        id: "bomba1",
        question: "¿Cuál es el síntoma principal que presenta el sistema de bombeo de agua?",
        options: [
          { label: "La bomba zumba o hace ruido fuerte pero no enciende ni saca agua", nextStep: "bomba_zumba" },
          { label: "Enciende de manera intermitente cada pocos segundos (prende y apaga rápido)", nextStep: "bomba_cicla" },
          { label: "La bomba funciona constantemente pero ya no sube agua al pozo elevado o tanque", nextStep: "bomba_cavita" }
        ]
      },
      {
        id: "bomba_zumba",
        question: "Un zumbido sin giro de motor acostumbra ser por capacitor quemado, rotor atascado por óxido o falta de una fase eléctrica (sistema trifásico). ¿Ha estado la bomba inactiva por más de un mes?",
        options: [
          { label: "Sí, estuvo apagada varias semanas o meses", nextStep: "bomba3_rusted" },
          { label: "No, funciona todos los días y hoy falló", nextStep: "bomba3_electric_fail" }
        ]
      },
      {
        id: "bomba3_rusted",
        conclusion: {
          level: "Amarillo",
          diagnosis: "Impulsor o rotor bloqueado mecánicamente por incrustaciones o sarro.",
          advice: "El agua dura peruana deposita carbonatos de calcio en el impulsor de bronce, soldando las tolerancias mecánicas. Intentar prenderla así recalienta el embobinado hasta fundir el barniz dieléctrico. Es urgente desmontar el cabezal hidráulico para limpieza, desincrustado manual y giro inicial de eje. INGESAM realiza este mantenimiento exprés en su taller especializado.",
          actionText: "Desbloquear Electrobomba Atascada"
        }
      },
      {
        id: "bomba3_electric_fail",
        conclusion: {
          level: "Rojo",
          diagnosis: "Condensador de arranque desvalorizado o bobina de arranque quemada.",
          advice: "El motor requiere un torque inicial que provee el condensador. Si este explota o pierde potencia, el motor no puede vencer la inercia y zumba hasta que activa el relé térmico de protección. Requiere el reemplazo inmediato del capacitor por uno de idénticos microfaradios (uF) y voltaje, o rebobinar el estator de cobre. ¡No la mantenga zumbando más de 5 segundos!",
          actionText: "Cambio de Capacitor / Rebobinar estator"
        }
      },
      {
        id: "bomba_cicla",
        conclusion: {
          level: "Amarillo",
          diagnosis: "Pérdida de precarga de aire en el tanque hidroneumático o membrana rota.",
          advice: "Cuando la bomba arranca y para constantemente en segundos, el tanque hidroneumático ha perdido su colchón de aire o la membrana elástica interna de caucho se ha perforado, llenándose todo de agua incompresible. El presostato detecta aumento de presión al instante y apaga, pero al abrir un grifo cae a cero de inmediato. Esto destruye los contactos del relay y quema el motor por fatiga de arranques. INGESAM calibra la precarga de nitrógeno/aire y cambia membranas a medida.",
          actionText: "Arreglar Presión Constante / Hidroneumático de Agua"
        }
      },
      {
        id: "bomba_cavita",
        conclusion: {
          level: "Rojo",
          diagnosis: "Descebado por falla en válvula check (de pie) o cisterna sin nivel seguro.",
          advice: "La bomba está succionando aire. Esto ocurre cuando la válvula check inferior en el fondo de la cisterna permite el retorno del agua y deja la tubería vacía, o el nivel de la cisterna es crítico. Trabajar en seco (sin agua) calienta el sello mecánico de grafito y cerámica hasta trizarlo, provocando inundación del motor. Apague el equipo y verifique si el pozo cisterna tiene agua suficiente. INGESAM realiza reemplazo de válvulas check de bronce pesado y cebado al vacío.",
          actionText: "Reparar Válvula Check / Cebado de Bomba hídrica"
        }
      }
    ]
  },
  cerco: {
    title: "Averías en Cerco Eléctrico / Seguridad",
    icon: Shield,
    steps: [
      {
        id: "cerco1",
        question: "¿Qué anomalía reporta el energizador de su cerco perimétrico de seguridad?",
        options: [
          { label: "La alarma suena constantemente apenas enciendo el cerco eléctrico", nextStep: "cerco_alarma_directa" },
          { label: "No suena la alarma, pero el cerco da un chispazo regular audible ('clic-clic') en el exterior muy fuerte", nextStep: "cerco_chispa" },
          { label: "El equipo indica batería baja o no enciende con luz principal apagada", nextStep: "cerco_bateria" }
        ]
      },
      {
        id: "cerco_alarma_directa",
        question: "Si suena directamente, significa que el circuito de alto voltaje se ha abierto por rotura de cable, o se está fugando a tierra (postes de fierro). ¿Hay árboles o vegetación chocando con las líneas del cerco?",
        options: [
          { label: "Sí, hay ramas o hiedras creciendo cerca", nextStep: "cerco3_ramas" },
          { label: "No, las líneas están despejadas a simple vista", nextStep: "cerco3_aislador" }
        ]
      },
      {
        id: "cerco3_ramas",
        conclusion: {
          level: "Verde",
          diagnosis: "Fuga del pulso de alta tensión a través de vegetación húmeda.",
          advice: "La savia y el agua de las hojas de árboles son conductores eléctricos a 12,000 Voltios. El pulso del energizador salta por la planta hacia el muro de concreto, asumiéndolo como intruso y gatillando la alarma de pánico. Realice una poda de seguridad manteniendo al menos 15cm de distancia entre cualquier hoja y el cable conductor. Vuelva a activar el cerco.",
          actionText: "Coordinar Mantenimiento Perimétrico Integral"
        }
      },
      {
        id: "cerco3_aislador",
        conclusion: {
          level: "Amarillo",
          diagnosis: "Aislador templador o intermedio fisurado por calor UV.",
          advice: "Los aisladores de plástico baratos o antiguos se resecan por la radiación solar peruana. Se forman microfisuras invisibles por donde el pulso de alto voltaje fluye hacia el poste metálico directo a la estructura. Requiere sustitución urgente de aisladores plásticos por modelos de policarbonato con aditivo anti-UV y tensado de hilos. INGESAM utiliza insumos de alta gama para asegurar cero falsas alarmas.",
          actionText: "Sustitución de Aisladores de Cerco"
        }
      },
      {
        id: "cerco_chispa",
        conclusion: {
          level: "Amarillo",
          diagnosis: "Arqueo de pulso eléctrico (salto directo a estructura).",
          advice: "Ese característico sonido de 'clic-clic' fuerte en el muro es un arco eléctrico activo. Un cable de alta tensión está demasiado cerca de un poste, o el aislador se rompió y la electricidad salta por el aire buscando tierra. Esto genera una caída drástica en el voltaje disuasivo del perímetro (bajando de los 8,000V de ley), dejando el cerco inefectivo contra intrusos. Requiere recolocación física o re-encintado dieléctrico.",
          actionText: "Detectar y Aislar Punto de Fuga"
        }
      },
      {
        id: "cerco_bateria",
        conclusion: {
          level: "Amarillo",
          diagnosis: "Batería de respaldo agotada / Falta de alimentación AC.",
          advice: "La batería interna de plomo-ácido de 12V 4Ah o 7Ah dura un promedio de 2 a 3 años. Al vencerse, si hay un corte de luz o manipulación por ladrones, el cerco se apagará por completo instantáneamente, dejando su local desprotegido. Reemplazamos baterías selladas libres de mantenimiento de inmediato y certificamos el circuito de carga del transformador.",
          actionText: "Cambiar Batería de Cerco Eléctrico"
        }
      }
    ]
  }
};

const TESTIMONIALS: Testimonial[] = [
  {
    company: "Condominio La Ensenada de Surco",
    clientName: "Ing. Carlos Mendoza",
    role: "Presidente de la Junta de Propietarios",
    location: "Santiago de Surco, Lima",
    rating: 5,
    comment: "Teníamos un problema urgente con la electrobomba de presión constante que abastecía a 40 departamentos. INGESAM acudió un sábado en la tarde, desmontó el equipo, realizó el cambio de sellos mecánicos y reconfiguró el variador de velocidad. El servicio fue sumamente profesional y transparente.",
    serviceType: "Electromecánica e Hidráulica"
  },
  {
    company: "Cadena de Minimercados El Buen Precio",
    clientName: "Silvia Arrieta",
    role: "Gerente de Operaciones",
    location: "Miraflores, Lima",
    rating: 5,
    comment: "Defensa Civil nos dio un plazo menor a 5 días para presentar el protocolo de pozo a tierra. El equipo de INGESAM hizo el mantenimiento con reactivo químico especializado, la medición demostró 8.4 Ohms y nos entregó el expediente firmado en menos de 24 horas. ¡Altamente recomendados para B2B!",
    serviceType: "Electricidad y Puesta a Tierra"
  },
  {
    company: "Almacenes Logísticos del Pacífico S.A.",
    clientName: "Erick Sandoval",
    role: "Jefe de Prevención de Riesgos",
    location: "Callao",
    rating: 5,
    comment: "Instalaron todo el cercamiento perimetral de seguridad y el sistema contra incendio normado NFPA 72 en nuestro nuevo almacén de 2000m2. Pasamos la inspección municipal de detalle de INDECI a la primera. El trato posventa y la calidad metálica es excelente.",
    serviceType: "Sistemas de Seguridad y NFPA"
  }
];

// Helper to generate unique diagnostic result code
const generateResultCode = (category: string, stepId: string) => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ING-${category.toUpperCase().slice(0,3)}-${stepId.toUpperCase()}-${rand}`;
};

// ==========================================
// CORE APP COMPONENT
// ==========================================

export default function App() {
  // Mobile menu control
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Tab selections
  const [activeTab, setActiveTab] = useState<"electronica" | "electricidad" | "mecanica">("electricidad");
  
  // Custom Estimator state
  const [selectedItems, setSelectedItems] = useState<SelectedEstimatorItem[]>([]);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientLocation, setClientLocation] = useState("");
  const [clientComment, setClientComment] = useState("");
  const [quoteNumber, setQuoteNumber] = useState("");
  const [generatedQuote, setGeneratedQuote] = useState<boolean>(false);

  // Diagnostic wizard state
  const [activeDiagnosticKey, setActiveDiagnosticKey] = useState<"tablero" | "bomba" | "cerco">("tablero");
  const [currentStepIndex, setCurrentStepIndex] = useState<string>("tab1");
  const [diagnosticHistory, setDiagnosticHistory] = useState<string[]>([]);
  const [verifiedDiagnosis, setVerifiedDiagnosis] = useState<any | null>(null);

  // Gemini AI Chat state
  const [chatMessages, setChatMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "¡Hola! Soy IngesaBot, Asistente de IA e Ingeniero Supervisor de INGESAM SERVICIOS GENERALES S.A.C. 🇵🇪\n\n¿Tienes alguna duda de mantenimiento, necesitas un diagnóstico preliminar de un equipo o deseas ayuda para planificar una cotización técnica para tu negocio, condominio u hogar? Cuéntame tu problema detalladamente."
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize quote number once
  useEffect(() => {
    const d = new Date();
    const formattedDate = `${d.getFullYear().toString().slice(-2)}${(d.getMonth()+1).toString().padStart(2, "0")}${d.getDate().toString().padStart(2, "0")}`;
    const rand = Math.floor(100 + Math.random() * 900);
    setQuoteNumber(`ING-COT-${formattedDate}-${rand}`);
  }, []);

  // Set up Diagnostic steps restart if active group changes
  const handleDiagnosticCategoryChange = (key: "tablero" | "bomba" | "cerco") => {
    setActiveDiagnosticKey(key);
    let startStep = "tab1";
    if (key === "bomba") startStep = "bomba1";
    if (key === "cerco") startStep = "cerco1";
    setCurrentStepIndex(startStep);
    setDiagnosticHistory([]);
    setVerifiedDiagnosis(null);
  };

  // Scroll to end of chat when messages update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Handle diagnostic option click
  const handleDiagnosticOption = (option: any) => {
    const currentSteps = DIAGNOSTIC_STEPS[activeDiagnosticKey].steps;
    const currentStep = currentSteps.find(s => s.id === currentStepIndex);
    
    if (currentStep) {
      setDiagnosticHistory(prev => [...prev, currentStepIndex]);
    }

    if (option.nextStep) {
      setCurrentStepIndex(option.nextStep);
    } else {
      // It's a conclusion step directly, but our static array has separate items
      // Check if nextStep points to conclusion ID or matches conclusion directly
      const nextStepObj = currentSteps.find(s => s.id === option.nextStep);
      console.log("Next step:", nextStepObj);
    }
  };

  // Check if current state in diagnostic wizard is a conclusion
  const currentStep = useMemo(() => {
    return DIAGNOSTIC_STEPS[activeDiagnosticKey].steps.find(s => s.id === currentStepIndex);
  }, [activeDiagnosticKey, currentStepIndex]);

  // Go back one step in diagnostic
  const handleDiagnosticBack = () => {
    if (diagnosticHistory.length > 0) {
      const prev = [...diagnosticHistory];
      const last = prev.pop();
      setDiagnosticHistory(prev);
      if (last) {
        setCurrentStepIndex(last);
        setVerifiedDiagnosis(null);
      }
    }
  };

  // Reset diagnostic
  const handleDiagnosticReset = () => {
    let startStep = "tab1";
    if (activeDiagnosticKey === "bomba") startStep = "bomba1";
    if (activeDiagnosticKey === "cerco") startStep = "cerco1";
    setCurrentStepIndex(startStep);
    setDiagnosticHistory([]);
    setVerifiedDiagnosis(null);
  };

  // Estimator Action handlers
  const handleAddCatalogItem = (item: EstimatorItem) => {
    setSelectedItems(prev => {
      const existing = prev.find(i => i.item.id === item.id);
      if (existing) {
        return prev.map(i => i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      } else {
        return [...prev, { item, quantity: item.defaultQty || 1, specValue: item.id === "pozo-a-tierra-nuevo" ? 15 : undefined }];
      }
    });
  };

  const handleRemoveEstimatorItem = (itemId: string) => {
    setSelectedItems(prev => prev.filter(i => i.item.id !== itemId));
  };

  const handleUpdateQty = (itemId: string, multiplier: number) => {
    setSelectedItems(prev => prev.map(i => {
      if (i.item.id === itemId) {
        const newQty = Math.max(1, i.quantity + multiplier);
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  const handleUpdateSpec = (itemId: string, spec: number) => {
    setSelectedItems(prev => prev.map(i => {
      if (i.item.id === itemId) {
        return { ...i, specValue: spec };
      }
      return i;
    }));
  };

  // Estimator Total Calculations
  const calculatedTotal = useMemo(() => {
    return selectedItems.reduce((acc, curr) => {
      let multiplier = 1;
      // Metros de cerco
      if (curr.item.id === "cerco-electrico-metro") {
        multiplier = curr.quantity;
      } else {
        multiplier = curr.quantity;
      }
      return acc + (curr.item.basePrice * multiplier);
    }, 0);
  }, [selectedItems]);

  // Formulate WhatsApp message text for estimate
  const formulateWhatsAppEstimate = () => {
    const dateStr = new Date().toLocaleDateString("es-PE");
    let msg = `*INGESAM SERVICIOS GENERALES S.A.C.*\n`;
    msg += `_Solicitud de Cotización Formal_\n`;
    msg += `----------------------------------------------\n`;
    msg += `*Código de Solicitud:* ${quoteNumber}\n`;
    msg += `*Fecha de Solicitud:* ${dateStr}\n\n`;
    msg += `*DATOS DEL CLIENTE:*\n`;
    msg += `*Nombre:* ${clientName || "Cliente Particular"}\n`;
    msg += `*Teléfono:* ${clientPhone || "No especificado"}\n`;
    msg += `*Ubicación / Distrito:* ${clientLocation || "A nivel nacional / Lima"}\n`;
    if (clientComment) msg += `*Comentarios:* ${clientComment}\n`;
    msg += `\n*REQUERIMIENTO DE SERVICIOS TÉCNICOS:*\n`;
    
    selectedItems.forEach((it, idx) => {
      const price = it.item.basePrice * it.quantity;
      msg += `${idx + 1}. *${it.item.name}* (Ref: S/. ${it.item.basePrice})\n`;
      msg += `   - Cantidad: ${it.quantity} ${it.item.unit}(s)\n`;
      if (it.specValue) {
        msg += `   - Especificación: ${it.specValue} Ohms requeridos\n`;
      }
      msg += `   - Descripción técnica breve: ${it.item.description.slice(0, 75)}...\n`;
    });

    msg += `\n*Monto de Estimación Referencial:* S/. ${calculatedTotal.toLocaleString("es-PE", { minimumFractionDigits: 2 })}\n`;
    msg += `----------------------------------------------\n`;
    msg += `_Deseo recibir una llamada de un ingeniero de INGESAM para agendar una visita técnica presencial coordinada._`;
    return encodeURIComponent(msg);
  };

  // Prepare and open WhatsApp
  const handleSendWhatsAppEstimate = () => {
    if (selectedItems.length === 0) return;
    setGeneratedQuote(true);
    const text = formulateWhatsAppEstimate();
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank");
  };

  // Send diagnostic conclusion to WhatsApp
  const handleSendDiagnosticWhatsApp = (diagnosisTitle: string, diagnosisText: string, level: string, adviceText: string) => {
    const resCode = generateResultCode(activeDiagnosticKey, currentStepIndex);
    let msg = `*INGESAM SERVICIOS GENERALES S.A.C. - SOPORTE TÉCNICO PERU*\n`;
    msg += `*REPORTE DE AUTODIAGNÓSTICO AUTOMÁTICO DE AVERÍA*\n`;
    msg += `------------------------------------------------------\n`;
    msg += `*Código Reporte:* ${resCode}\n`;
    msg += `*Categoría:* ${DIAGNOSTIC_STEPS[activeDiagnosticKey].title}\n`;
    msg += `*Problema Detectado:* ${diagnosisTitle}\n`;
    msg += `*Gravedad en Sistema:* [${level.toUpperCase()}] \n`;
    msg += `\n*Detalle del Autodiagnóstico:*\n${diagnosisText}\n`;
    msg += `\n*Consejo Técnico Crítico:*\n${adviceText}\n`;
    msg += `\n------------------------------------------------------\n`;
    msg += `_Solicito la presencia urgente de un inspector técnico autorizado para evaluar y presupuestar las correcciones físicas._`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  // Formulate diagnostic result and send to INGESAM AI Chatbot automatically
  const handleInjectDiagnosticToAi = (diagnosisTitle: string, diagnosisText: string, level: string, adviceText: string) => {
    const injectText = `Hola IngesaBot, acabo de realizar la guía de autodiagnóstico en la sección de "${DIAGNOSTIC_STEPS[activeDiagnosticKey].title}".\n\nMi resultado arrojó un nivel de riesgo [${level}] con el diagnóstico: "${diagnosisTitle}". Se identificó lo siguiente:\n"${diagnosisText}"\n\nEl consejo brindado fue:\n"${adviceText}"\n\n¿Por qué ocurre esto a nivel físico en la instalación peruana? ¿Cuáles son los riesgos si decido no repararlo a tiempo? ¿Qué repuestos de calidad o soluciones me recomiendas como parte de INGESAM?`;
    
    // Switch view to chat & push message
    const element = document.getElementById("ia-assistant");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }

    setChatMessages(prev => [
      ...prev,
      {
        id: `inject-${Date.now()}`,
        role: "user",
        content: injectText
      }
    ]);
    
    // Fire the API call
    triggerGeminiCall([
      ...chatMessages,
      {
        id: `inject-${Date.now()}`,
        role: "user",
        content: injectText
      }
    ]);
  };

  // Call node server backend Gemini API securely
  const triggerGeminiCall = async (allMessages: Message[]) => {
    setIsAiLoading(true);
    try {
      // Map message history to simple role/content for the server handler
      const requestMessages = allMessages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: requestMessages,
          selectedSystem: activeTab
        })
      });

      const data = await res.json();
      if (res.ok && data.text) {
        setChatMessages(prev => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: "assistant",
            content: data.text
          }
        ]);
      } else {
        setChatMessages(prev => [
          ...prev,
          {
            id: `ai-err-${Date.now()}`,
            role: "assistant",
            content: `⚠️ Error de Asistencia: ${data.error || "No se pudo obtener respuesta del servidor."}\n\nPor favor, verifica si configuraste tu clave secreta de Gemini (GEMINI_API_KEY) en el panel de Secrets de AI Studio, o escríbenos directamente a WhatsApp (+51 926 892 342) para soporte inmediato.`
          }
        ]);
      }
    } catch (err: any) {
      console.error(err);
      setChatMessages(prev => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          role: "assistant",
          content: "⚠️ No se pudo establecer conexión con el servidor técnico de INGESAM. Asegúrate de que el servidor esté encendido o comunícate vía WhatsApp directa."
        }
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Manual chat submit from input
  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isAiLoading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: chatInput
    };

    const newHistory = [...chatMessages, userMsg];
    setChatMessages(newHistory);
    setChatInput("");
    
    triggerGeminiCall(newHistory);
  };

  // Fast suggestion chip handlers
  const handleSuggestionChip = (question: string) => {
    if (isAiLoading) return;
    const userMsg: Message = {
      id: `user-chip-${Date.now()}`,
      role: "user",
      content: question
    };
    const newHistory = [...chatMessages, userMsg];
    setChatMessages(newHistory);
    triggerGeminiCall(newHistory);
  };

  // Print/Download PDF action (uses window.print() adapted for styling, or nicely formats mock)
  const handlePrintQuote = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#f4f4f2] text-zinc-900 flex flex-col font-sans border-4 sm:border-[10px] border-zinc-900 selection:bg-orange-600 selection:text-white">
      
      {/* ==========================================
          OFFICIAL CORPORATE HEADER
          ========================================== */}
      <header id="header-main" className="sticky top-0 z-50 bg-[#f4f4f2] text-zinc-900 border-b-4 border-zinc-900 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          
          {/* Logo & Corporate Form name */}
          <div className="flex items-center space-x-3">
            <div className="bg-zinc-900 text-white p-2.5 border-2 border-zinc-900 font-bold shadow-[2px_2px_0px_0px_rgba(234,88,12,1)]">
              <Building className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <span className="font-sans text-3xl font-black tracking-tighter text-zinc-900 flex items-center leading-none">
                INGESAM
                <span className="text-orange-600 text-[10px] font-sans font-bold px-1.5 py-0.5 ml-2 border-2 border-zinc-900 rounded bg-[#ffffff] uppercase tracking-wider">
                  S.A.C
                </span>
              </span>
              <p className="text-[10px] text-orange-600 font-bold tracking-[0.25em] uppercase hidden sm:block mt-0.5">
                Servicios Generales S.A.C.
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6 text-xs font-black uppercase tracking-widest text-[#18181b]">
            <a href="#servicios" className="hover:text-orange-600 hover:underline decoration-2 underline-offset-4 transition-colors py-1.5">Servicios</a>
            <a href="#casos-frecuentes" className="hover:text-orange-600 hover:underline decoration-2 underline-offset-4 transition-colors py-1.5">Problemas</a>
            <a href="#diagnostico-wizard" className="hover:text-orange-600 transition-colors bg-zinc-900 text-white px-3 py-1 border border-zinc-900">Autodiagnóstico</a>
            <a href="#cotizador-express" className="hover:text-orange-600 transition-colors py-1.5 flex items-center gap-1">
              <Calculator className="w-3.5 h-3.5 text-orange-600" /> Cotizador
            </a>
            <a href="#ia-assistant" className="hover:text-orange-600 transition-colors py-1.5 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-orange-600 animate-pulse" /> Soporte IA
            </a>
            <a href="#contacto" className="hover:text-orange-600 transition-colors py-1.5">Contacto</a>
          </nav>

          {/* Call / WhatsApp Direct button */}
          <div className="hidden lg:flex items-center space-x-3">
            <a 
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank" 
              referrerPolicy="no-referrer"
              className="bg-[#ffffff] hover:bg-zinc-900 border-2 border-zinc-900 text-zinc-900 hover:text-white font-black text-xs px-5 py-2.5 transition-all shadow-[3px_3px_0px_0px_rgba(24,24,27,1)] hover:shadow-none"
              id="cta-whatsapp-top"
            >
              <Phone className="w-3.5 h-3.5" />
              WHATSAPP: +51 926 892 342
            </a>
          </div>

          {/* Mobile menu trigger */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="md:hidden p-2 text-zinc-900 hover:text-orange-600 focus:outline-none border-2 border-zinc-900 bg-white shadow-[2px_2px_0px_0px_rgba(24,24,27,1)] font-bold text-xs"
            aria-label="Menú móvil"
            id="mobile-menu-btn"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Navigation Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden bg-[#f4f4f2] border-t-2 border-zinc-900 overflow-hidden"
            >
              <div className="px-4 py-6 space-y-4 flex flex-col font-black uppercase text-xs tracking-widest text-zinc-900">
                <a href="#servicios" onClick={() => setMobileMenuOpen(false)} className="hover:text-orange-600 py-1 border-b border-zinc-300">Nuestros Servicios</a>
                <a href="#casos-frecuentes" onClick={() => setMobileMenuOpen(false)} className="hover:text-orange-600 py-1 border-b border-zinc-300">Problemas Comunes</a>
                <a href="#diagnostico-wizard" onClick={() => setMobileMenuOpen(false)} className="hover:text-orange-600 py-1 border-b border-zinc-300">Autodiagnóstico Integrado</a>
                <a href="#cotizador-express" onClick={() => setMobileMenuOpen(false)} className="hover:text-orange-600 py-1 border-b border-zinc-300">Calculadora de Presupuestos</a>
                <a href="#ia-assistant" onClick={() => setMobileMenuOpen(false)} className="hover:text-orange-600 py-1 text-orange-600 font-black border-b border-zinc-200">Conversar con IA de Soporte</a>
                <a href="#contacto" onClick={() => setMobileMenuOpen(false)} className="hover:text-orange-600 py-1 text-zinc-900">Ubicación y Enlace Directo</a>
                
                <a 
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="bg-orange-600 text-white font-black block text-center py-3 border-2 border-zinc-900 shadow-[4px_4px_0px_0px_rgba(24,24,27,1)]"
                >
                  WhatsApp Soporte Directo
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ==========================================
          HERO & BRAND HIGHLIGHT SECTION
          ========================================== */}
      <section className="relative overflow-hidden bg-[#ffffff] text-zinc-900 pt-16 pb-20 md:pt-20 md:pb-24 px-4 border-b-4 border-zinc-900 animate-fade-in">
        {/* Decorative Grid vector overlay */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#ea580c_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>
        
        <div className="max-w-7xl mx-auto grid md:grid-cols-12 gap-12 relative z-10">
          
          {/* Left vertical branding rail on large desktop identical to the core theme */}
          <div className="hidden lg:flex col-span-1 border-r-2 border-zinc-200 items-center justify-center -my-20">
            <p className="origin-center -rotate-90 whitespace-nowrap text-[11px] font-mono font-bold tracking-[0.55em] text-zinc-400 uppercase">
              INGESAM — INDUSTRIAL SOLUTIONS — EST. 2026
            </p>
          </div>

          <div className="md:col-span-12 lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="inline-flex items-center space-x-2 bg-orange-100 border-2 border-zinc-900 py-1.5 px-3.5 text-orange-600 text-[10px] font-black uppercase tracking-wider self-start shadow-[3px_3px_0px_0px_rgba(24,24,27,1)]">
              <Zap className="w-3.5 h-3.5 text-orange-600 animate-pulse" />
              <span>Soporte Técnico Especializado e Ingeniería Multidisciplinaria</span>
            </div>
            
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-sans tracking-tighter leading-[0.85] italic skew-x-[-4deg] font-black uppercase text-zinc-900">
              PROTECCIÓN <br className="hidden sm:block"/>
              <span className="text-orange-600 font-black">SUBESTÁNDAR CON INGESAM</span>
            </h1>
            
            <p className="text-zinc-700 text-base sm:text-lg max-w-xl border-l-[6px] border-zinc-900 pl-6 py-2 leading-relaxed">
              La falta de seguridad expone su inversión. Proporcionamos sistemas de protección adecuados para negocios e industrias que no pueden permitirse el fallo. En <strong className="text-zinc-900">INGESAM</strong> resolvemos y certificamos.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <a 
                href="#cotizador-express" 
                className="bg-orange-600 hover:bg-zinc-900 border-2 border-zinc-900 text-white font-black text-xs uppercase tracking-widest px-8 py-4 flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(24,24,27,1)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
                id="hero-quote-btn"
              >
                <Calculator className="w-4 h-4" />
                Cotizador de Servicios Online
              </a>
              <a 
                href="#diagnostico-wizard" 
                className="bg-[#ffffff] hover:bg-zinc-100 border-2 border-zinc-900 text-zinc-900 font-black text-xs uppercase tracking-widest px-8 py-4 flex items-center justify-center gap-2 transition-all shadow-[4px_4px_0px_0px_rgba(234,88,12,1)]"
                id="hero-diag-btn"
              >
                <Wrench className="w-4 h-4 text-orange-600" />
                Guía de Autodiagnóstico
              </a>
            </div>

            {/* Micro value badges */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t-2 border-zinc-200 max-w-lg">
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-orange-600 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="text-xs text-zinc-900 font-extrabold uppercase">Respuesta Urgente</h4>
                  <p className="text-[10px] text-zinc-500 font-bold">Atención rápida 24/7 Lima</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-orange-600 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="text-xs text-zinc-900 font-extrabold uppercase">Firma de CIP</h4>
                  <p className="text-[10px] text-zinc-500 font-bold">Expedientes listos INDECI</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-orange-600 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="text-xs text-zinc-900 font-extrabold uppercase">Mantenimiento</h4>
                  <p className="text-[10px] text-zinc-500 font-bold">Ahorro hasta el 65%</p>
                </div>
              </div>
            </div>

          </div>

          {/* Graphical/Interactive widget panel representing technical control */}
          <div className="md:col-span-12 lg:col-span-5 flex items-center justify-center">
            <div className="w-full max-w-md bg-zinc-900 border-4 border-zinc-900 p-6 shadow-[8px_8px_0px_0px_rgba(234,88,12,1)] relative rounded-none text-white">
              <div className="absolute top-4 right-4 flex space-x-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-red-500/80 animate-ping"></span>
                <span className="w-3.5 h-3.5 rounded-full bg-red-600 absolute"></span>
                <span className="w-3.5 h-3.5 rounded-full bg-orange-500"></span>
              </div>
              
              <div className="flex items-center space-x-2 text-white text-xs font-mono font-bold mb-6 uppercase tracking-wider">
                <Terminal className="w-4 h-4 text-orange-600 animate-pulse" />
                <span>MONITOR COLECTOR INGESAM v2.4</span>
              </div>

              <div className="space-y-4 text-left">
                {/* Simulated telemetry bar 1 */}
                <div className="bg-[#1e1e21] p-4 border-2 border-zinc-750 rounded-none shadow-[2px_2px_0px_0px_rgba(255,255,255,0.07)]">
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="text-zinc-100 font-bold font-mono uppercase flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-orange-600" /> Pozo a Tierra #02
                    </span>
                    <span className="text-orange-500 font-black font-mono">11.4 Ohms (Ok)</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-2.5 border border-zinc-900 rounded-none overflow-hidden">
                    <div className="bg-orange-600 h-full w-[45%]"></div>
                  </div>
                  <p className="text-[9.5px] text-zinc-400 font-medium font-mono mt-1.5 leading-tight">Conforme a Código Nacional de Electricidad (Exigido &lt; 15 Ohms)</p>
                </div>

                {/* Simulated telemetry bar 2 */}
                <div className="bg-[#1e1e21] p-4 border-2 border-zinc-750 rounded-none shadow-[2px_2px_0px_0px_rgba(255,255,255,0.07)]">
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="text-zinc-100 font-bold font-mono uppercase flex items-center gap-1 border-l-2 border-orange-650 pl-1.5">
                      <Wrench className="w-3.5 h-3.5 text-orange-600" /> Red Hidráulica
                    </span>
                    <span className="text-orange-500 font-black font-mono">55 PSI (Estable)</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-2.5 border border-zinc-900 rounded-none overflow-hidden">
                    <div className="bg-orange-600 h-full w-[70%]"></div>
                  </div>
                  <p className="text-[9.5px] text-zinc-400 font-medium font-mono mt-1.5 leading-tight">Electrobomba Pedrollo 2.5 HP operando en rango óptimo</p>
                </div>

                {/* Simulated telemetry bar 3 */}
                <div className="bg-[#1e1e21] p-4 border-2 border-zinc-750 rounded-none shadow-[2px_2px_0px_0px_rgba(255,255,255,0.07)]">
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="text-zinc-100 font-bold font-mono uppercase flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5 text-orange-600" /> Cerco Muro Norte
                    </span>
                    <span className="text-orange-500 font-black font-mono">11,800 V (Activo)</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-2.5 border border-zinc-900 rounded-none overflow-hidden">
                    <div className="bg-orange-600 h-full w-[94%]"></div>
                  </div>
                  <p className="text-[9.5px] text-zinc-400 font-medium font-mono mt-1.5 leading-tight">Nivel disuasivo óptimo • Sin fugas detectadas</p>
                </div>

                {/* Quick assistant chat entry invitation */}
                <div className="bg-zinc-950 px-4 py-3 border-2 border-orange-600 flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-600 animate-pulse"></div>
                    <span className="text-zinc-350 text-[11px]">Asistente de IA está activo</span>
                  </div>
                  <a href="#ia-assistant" className="text-orange-550 font-bold hover:underline flex items-center gap-0.5">
                    Consultar avería <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ==========================================
          INTERACTIVE SERVICES EXPLORER MODULE
          ========================================== */}
      <section id="servicios" className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="bg-orange-100 border-2 border-zinc-900 text-orange-650 text-xs font-black px-3 py-1.5 inline-block uppercase tracking-wider mb-3 shadow-[2px_2px_0px_0px_rgba(24,24,27,1)]">
            Ingeniería y Servicios Robustos
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 tracking-tight uppercase italic skew-x-[-3deg]">
            Nuestras Áreas de Experiencia Especializada
          </h2>
          <p className="text-zinc-650 mt-4 text-base sm:text-lg leading-relaxed">
            Soporte calificado para industrias pesadas, almacenes retail, conjuntos de viviendas multifamiliares y urbanizaciones seguras. Selecciona una rama técnica para explorar.
          </p>

          {/* Peru Compliance disclaimer */}
          <div className="mt-5 inline-flex items-center gap-2.5 px-4 py-2 bg-white text-zinc-900 text-xs border-2 border-zinc-900 shadow-[3px_3px_0px_0px_rgba(234,88,12,1)]">
            <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0 animate-bounce" />
            <span className="font-bold uppercase tracking-wider">Todos los servicios cumplen con las exigencias del CNE de Perú, directivas de INDECI y normativas del MINSA.</span>
          </div>
        </div>

        {/* Tab switch control */}
        <div className="grid grid-cols-3 max-w-2xl mx-auto bg-zinc-900 p-2 border-4 border-zinc-900 mb-12 shadow-[6px_6px_0px_0px_rgba(24,24,27,1)]">
          <button 
            onClick={() => setActiveTab("electricidad")}
            className={`py-3.5 text-xs sm:text-sm font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${activeTab === "electricidad" ? "bg-white text-zinc-900 border-2 border-zinc-900" : "text-zinc-200 hover:text-white"}`}
          >
            <Zap className={`w-4 h-4 ${activeTab === "electricidad" ? "text-orange-600" : "text-orange-400"}`} />
            Electricidad
          </button>
          <button 
            onClick={() => setActiveTab("electronica")}
            className={`py-3.5 text-xs sm:text-sm font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${activeTab === "electronica" ? "bg-white text-zinc-900 border-2 border-zinc-900" : "text-zinc-200 hover:text-white"}`}
          >
            <Shield className={`w-4 h-4 ${activeTab === "electronica" ? "text-orange-600" : "text-orange-400"}`} />
            Electrónica
          </button>
          <button 
            onClick={() => setActiveTab("mecanica")}
            className={`py-3.5 text-xs sm:text-sm font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${activeTab === "mecanica" ? "bg-white text-zinc-900 border-2 border-zinc-900" : "text-zinc-200 hover:text-white"}`}
          >
            <Wrench className={`w-4 h-4 ${activeTab === "mecanica" ? "text-orange-600" : "text-orange-400"}`} />
            Mecánica
          </button>
        </div>

        {/* Dynamic Tab Body */}
        <div className="grid lg:grid-cols-12 gap-12 bg-white p-6 sm:p-10 border-4 border-zinc-900 shadow-[10px_10px_0px_0px_rgba(24,24,27,1)] relative">
          
          {/* Subtle branding seal behind the layout */}
          <div className="absolute right-0 bottom-0 text-zinc-200 font-extrabold text-[120px] font-mono leading-none tracking-tighter opacity-10 uppercase pointer-events-none -mr-8 -mb-12">
            {activeTab}
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <h3 className="text-2xl sm:text-4xl font-black text-zinc-900 tracking-tight uppercase italic skew-x-[-3deg]">
                {SERVICES_DATA[activeTab].title}
              </h3>
              <p className="text-orange-600 text-sm sm:text-base font-black uppercase tracking-wider mt-1">
                {SERVICES_DATA[activeTab].subtitle}
              </p>
            </div>

            <p className="text-zinc-700 text-sm sm:text-base leading-relaxed">
              {SERVICES_DATA[activeTab].description}
            </p>

            <div className="space-y-4">
              {SERVICES_DATA[activeTab].items.map((pkg, idx) => (
                <div key={idx} className="bg-[#fafaf8] p-5 border-2 border-zinc-900 shadow-[3px_3px_0px_0px_rgba(24,24,27,1)]">
                  <h4 className="font-extrabold text-zinc-900 flex items-center gap-2.5 uppercase tracking-wide">
                    <span className="w-5 h-5 bg-orange-600 text-white flex items-center justify-center text-xs font-black font-mono">
                      0{idx + 1}
                    </span>
                    {pkg.title}
                  </h4>
                  <ul className="mt-3 space-y-2 text-xs sm:text-sm text-zinc-700 pl-7 list-none border-l-2 border-orange-500">
                    {pkg.points.map((p, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-1.5"><span className="text-orange-600 font-bold">&#8212;</span> {p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Right details pane with statistics & quick quoting actions */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div className="bg-[#18181b] text-white border-2 border-zinc-900 p-6 space-y-6 shadow-[6px_6px_0px_0px_rgba(234,88,12,1)] relative text-left">
              <div className="absolute -top-3.5 right-4 bg-orange-600 text-white text-[10px] font-black px-3.5 py-1 border-2 border-zinc-900 uppercase transform rotate-2">
                Ingenieros Colegiados
              </div>
              <h4 className="font-black text-orange-500 font-sans text-xs uppercase tracking-widest border-b border-zinc-800 pb-2">
                Métricas de Garantía INGESAM
              </h4>

              <div className="space-y-4 font-sans">
                {SERVICES_DATA[activeTab].stats.map((stat, sIdx) => (
                  <div key={sIdx} className="border-b border-zinc-800 pb-3">
                    <p className="text-zinc-400 text-xs uppercase font-bold tracking-wider">{stat.label}</p>
                    <p className="text-3xl font-black text-white">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-zinc-950 p-4 border border-zinc-800 text-zinc-300 space-y-2">
                <p className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Star className="text-orange-500 w-3.5 h-3.5 fill-current" /> Calidad Asegurada
                </p>
                <p className="text-[11px] leading-relaxed">
                  Usamos únicamente repuestos con certificado de homologación eléctrica internacional y conductores de cobre del 99.9% de pureza (Indeco / Centelsa).
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <a 
                href="#cotizador-express" 
                className="bg-zinc-900 hover:bg-zinc-800 hover:text-orange-400 border-2 border-zinc-900 text-white font-black block text-center py-4 text-xs uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(234,88,12,1)]"
              >
                <Calculator className="w-4 h-4 text-orange-500 inline mr-1.5" />
                Agregar servicios a cotización
              </a>
              <div className="text-center">
                <span className="text-[11px] text-zinc-500 font-mono font-bold uppercase tracking-wider">
                  ¿Urgencia técnica? Llama al <a href={`https://wa.me/${WHATSAPP_NUMBER}`} className="text-orange-605 font-bold hover:underline">+51 926 892 342</a>
                </span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ==========================================
          PAIN POINTS / SOLUTIONS BOARD SECTION
          ========================================== */}
      <section id="casos-frecuentes" className="bg-zinc-900 text-white py-20 px-4 border-t-4 border-b-4 border-zinc-900 shadow-inner">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase italic skew-x-[-3deg]">
              ¿Falta de Seguridad o Suministro Inestable?
            </h2>
            <p className="text-zinc-400 mt-4 text-sm sm:text-base leading-relaxed">
              Identifica los problemas de riesgo normativo o falla industrial más frecuentes en Lima y encuentra la solución técnica certificada que INGESAM provee inmediatamente.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {PAIN_POINTS.map((point) => {
              const IconComp = point.icon;
              return (
                <div key={point.id} className="bg-[#ffffff] text-zinc-900 border-4 border-zinc-900 p-6 flex flex-col justify-between shadow-[6px_6px_0px_0px_#ea580c] hover:shadow-[10px_10px_0px_0px_rgba(24,24,27,1)] transition-all duration-300 group text-left">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="bg-zinc-900 p-3 border border-zinc-900 text-white">
                        <IconComp className="w-6 h-6 text-orange-500 transition-colors" />
                      </div>
                      <span className="text-[10px] uppercase font-black px-2.5 py-1.5 bg-orange-100 border border-zinc-900 text-orange-600 font-mono">
                        {point.badge}
                      </span>
                    </div>

                    <h3 className="text-xl font-black text-zinc-900 uppercase tracking-tight italic skew-x-[-1deg]">
                      {point.title}
                    </h3>

                    <div className="p-4 bg-orange-50 border-l-[5px] border-orange-600 border-2 border-zinc-900">
                      <p className="text-xs text-zinc-800 leading-relaxed font-sans">
                        <span className="font-black uppercase text-[9.5px] text-orange-600 block mb-1">El grave riesgo / Problema:</span>
                        {point.problem}
                      </p>
                    </div>

                    <div className="p-4 bg-zinc-100 border-l-[5px] border-zinc-900 border-2 border-zinc-900">
                      <p className="text-xs text-zinc-800 leading-relaxed font-sans font-medium">
                        <span className="font-black uppercase text-[9.5px] text-zinc-900 block mb-1">Nuestra Solución Técnica:</span>
                        {point.solution}
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 pt-4 border-t-2 border-zinc-200 space-y-2">
                    <button
                      onClick={() => handleInjectDiagnosticToAi(point.title, point.solution, "Análisis de Avería", "Solicitud de asistencia directa " + point.title)}
                      className="w-full bg-zinc-900 hover:bg-orange-605 text-white active:bg-zinc-950 transition-all text-xs py-2.5 font-bold uppercase tracking-wider flex items-center justify-center gap-1 border border-zinc-950 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-orange-500" /> Consultar con la IA
                    </button>
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`*INGESAM SERVICIOS GENERALES*\nNecesito asesoramiento urgente sobre el siguiente caso:\n*${point.title}*\n\nPor favor, comuníquenme con un ingeniero.`)}`}
                      target="_blank"
                      referrerPolicy="no-referrer"
                      className="w-full bg-orange-600 hover:bg-zinc-900 border-2 border-zinc-900 transition-all text-xs py-2.5 block text-center text-white font-black uppercase tracking-widest cursor-pointer shadow-[3px_3px_0px_0px_rgba(24,24,27,1)] hover:shadow-none"
                    >
                      WhatsApp Ingeniería
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ==========================================
          INTERACTIVE TECHNICAL DIAGNOSTICS WIZARD
          ========================================== */}
      <section id="diagnostico-wizard" className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="bg-orange-100 border-2 border-zinc-900 text-orange-650 text-xs font-black px-3 py-1.5 inline-block uppercase tracking-wider mb-3 shadow-[2px_2px_0px_0px_rgba(24,24,27,1)]">
            Soporte Preventivo Activo
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 tracking-tight uppercase italic skew-x-[-3deg]">
            Guía de Autodiagnóstico de Fallas Eléctricas y de Agua
          </h2>
          <p className="text-zinc-650 mt-4 text-base sm:text-lg">
            ¿Pandea la luz? ¿Se apagó la electrobomba de agua en su edificio? Utilice nuestra guía interactiva de toma de decisiones técnicas para evaluar preliminarmente el riesgo.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-0 bg-white border-4 border-zinc-900 shadow-[8px_8px_0px_0px_rgba(24,24,27,1)] rounded-none overflow-hidden">
          
          {/* Diagnostic Sidebar (selector) */}
          <div className="lg:col-span-4 bg-[#fafaf8] border-r-4 border-zinc-900 p-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="font-black text-zinc-900 text-xs uppercase tracking-wider font-mono border-b-2 border-zinc-900 pb-2 flex items-center justify-between">
                <span>Paso 1: Seleccionar Sistema</span>
                <span className="text-orange-600 font-black">● LIVE</span>
              </h4>

              <div className="space-y-3 text-left">
                {(Object.keys(DIAGNOSTIC_STEPS) as Array<"tablero" | "bomba" | "cerco">).map((key) => {
                  const item = DIAGNOSTIC_STEPS[key];
                  const Icon = item.icon;
                  const isSelected = activeDiagnosticKey === key;
                  return (
                    <button
                      key={key}
                      onClick={() => handleDiagnosticCategoryChange(key)}
                      className={`w-full p-4 rounded-none border-2 text-left transition-all flex items-center space-x-3 cursor-pointer ${isSelected ? "bg-zinc-900 text-white border-zinc-900 shadow-[3px_3px_0px_0px_rgba(234,88,12,1)]" : "bg-white text-zinc-900 border-zinc-900 hover:bg-zinc-50"}`}
                    >
                      <div className={`p-2.5 border-2 border-zinc-900 rounded-none ${isSelected ? "bg-[#ffffff] text-orange-600" : "bg-zinc-100 text-zinc-500"}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-extrabold text-xs sm:text-sm uppercase tracking-tight leading-tight">{item.title}</p>
                        <p className={`text-[10px] mt-1 font-mono tracking-wide ${isSelected ? "text-zinc-300" : "text-zinc-500"}`}>
                          Analizar averías o paros de seguridad
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 bg-orange-50 p-4 border-2 border-zinc-900 shadow-[3px_3px_0px_0px_rgba(24,24,27,1)] text-zinc-900 space-y-1.5 text-xs text-left">
              <span className="font-black flex items-center gap-1.5 text-orange-650 uppercase text-[10px] tracking-wider mb-1">
                <AlertCircle className="w-4 h-4 text-orange-600" /> Advertencia de Seguridad
              </span>
              <p className="leading-relaxed font-medium">
                No manipule componentes metálicos internos en tableros ni intente abrir disyuntores húmedos. Corte la llave general si hay peligro de inundación eminente en los motores.
              </p>
            </div>
          </div>

          {/* Interactive Steps Body */}
          <div className="lg:col-span-8 p-6 sm:p-10 flex flex-col justify-between min-h-[380px] bg-white text-left">
            
            {/* Header of step */}
            <div className="flex justify-between items-center border-b-2 border-zinc-900 pb-4 mb-6">
              <h4 className="font-extrabold text-[#18181b] text-xs uppercase tracking-widest">
                Diagnóstico de <span className="text-orange-600 font-black underline decoration-2">{DIAGNOSTIC_STEPS[activeDiagnosticKey].title}</span>
              </h4>
              <div className="flex items-center gap-3">
                {diagnosticHistory.length > 0 && (
                  <button 
                    onClick={handleDiagnosticBack}
                    className="text-xs bg-zinc-900 hover:bg-orange-605 text-white py-1.5 px-3 border border-zinc-900 rounded-none font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Detrás
                  </button>
                )}
                <button 
                  onClick={handleDiagnosticReset} 
                  className="text-xs text-orange-600 hover:underline font-black uppercase tracking-widest cursor-pointer"
                >
                  Reiniciar Guía
                </button>
              </div>
            </div>

            {/* Step Question or Conclusion */}
            <div className="my-auto py-4">
              {currentStep && currentStep.question ? (
                // Question Mode
                <div className="space-y-6">
                  <span className="font-black text-xs font-mono uppercase bg-orange-100 border-2 border-zinc-900 px-3 py-1 text-orange-600 shadow-[2px_2px_0px_0px_rgba(24,24,27,1)]">
                    Pregunta Preliminar
                  </span>
                  
                  <h3 className="text-lg sm:text-2xl font-black text-zinc-950 leading-tight uppercase tracking-tight">
                    {currentStep.question}
                  </h3>

                  <div className="grid sm:grid-cols-1 gap-3.5 pt-2">
                    {currentStep.options.map((option, oIdx) => (
                      <button
                        key={oIdx}
                        onClick={() => handleDiagnosticOption(option)}
                        className="w-full p-4 rounded-none bg-white border-2 border-zinc-900 text-left font-black text-zinc-900 hover:bg-zinc-900 hover:text-white transition-all flex items-center justify-between group cursor-pointer shadow-[3px_3px_0px_0px_rgba(234,88,12,1)] hover:shadow-none"
                      >
                        <span className="text-xs sm:text-sm uppercase tracking-wide">{option.label}</span>
                        <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : currentStep && currentStep.conclusion ? (
                // Conclusion Mode
                <div className="space-y-6">
                  <div className="flex items-center space-x-2">
                    <span className={`font-black font-mono text-[10px] tracking-widest uppercase px-3 py-1.5 border-2 border-zinc-900 text-white ${currentStep.conclusion.level === "Rojo" ? "bg-red-650 animate-pulse" : "bg-orange-550"}`}>
                      Nivel de Peligro: {currentStep.conclusion.level}
                    </span>
                    <span className="text-xs font-mono font-bold uppercase text-zinc-500 tracking-wide">Resultado Generado</span>
                  </div>

                  <div className="p-5 bg-[#fafaf8] border-2 border-zinc-900 rounded-none shadow-[4px_4px_0px_0px_rgba(24,24,27,1)] space-y-4">
                    <h3 className="text-xl sm:text-2xl font-black text-zinc-950 uppercase tracking-tight italic skew-x-[-2deg]">
                      {currentStep.conclusion.diagnosis}
                    </h3>
                    <p className="text-zinc-700 text-sm leading-relaxed whitespace-pre-line border-l-4 border-orange-650 pl-4 font-medium">
                      {currentStep.conclusion.advice}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 pt-2">
                    <button
                      onClick={() => handleInjectDiagnosticToAi(currentStep.conclusion.diagnosis, currentStep.conclusion.advice, currentStep.conclusion.level, "Revisión técnica de emergencia")}
                      className="bg-zinc-900 hover:bg-zinc-850 border-2 border-zinc-900 text-white font-black py-4 px-6 rounded-none text-xs uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-[3px_3px_0px_0px_rgba(234,88,12,1)]"
                    >
                      <Sparkles className="w-4 h-4 text-orange-550" />
                      Preguntar a IngesaBot IA detalles
                    </button>
                    
                    <button
                      onClick={() => handleSendDiagnosticWhatsApp(currentStep.conclusion.diagnosis, currentStep.conclusion.advice, currentStep.conclusion.level, "Consejo general emitido")}
                      className="bg-orange-600 hover:bg-zinc-900 border-2 border-zinc-900 text-white font-black py-4 px-6 rounded-none text-xs uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-[3px_3px_0px_0px_rgba(24,24,27,1)]"
                    >
                      <Phone className="w-4 h-4" />
                      {currentStep.conclusion.actionText} (WhatsApp)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-zinc-500 text-sm font-bold uppercase tracking-wider">Cargando paso...</p>
                  <button onClick={handleDiagnosticReset} className="mt-4 text-xs text-orange-600 font-extrabold hover:underline uppercase tracking-widest">Reiniciar guía de diagnóstico</button>
                </div>
              )}
            </div>

            {/* Footer markers */}
            <div className="border-t-2 border-zinc-900 pt-4 mt-6 flex justify-between text-[11px] text-zinc-400 font-mono">
              <span>INGESAM S.A.C • Manual Técnico de Respuestas Generales</span>
              <span>Ref: CNE-Sección 060 / NFPA-72</span>
            </div>

          </div>

        </div>
      </section>

      {/* ==========================================
          SMART ESTIMATOR & RFQ MAKER MODULE
          ========================================== */}
      <section id="cotizador-express" className="py-20 px-4 bg-[#f4f4f2] text-zinc-900 relative border-b-4 border-zinc-900">
        
        {/* Background style */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#18181b_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>

        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="bg-zinc-900 border-2 border-zinc-900 text-white text-xs font-black px-3.5 py-1.5 inline-block uppercase tracking-widest mb-3 shadow-[2px_2px_0px_0px_rgba(234,88,12,1)]">
              Herramienta Avanzada B2B / Residencial
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tighter text-zinc-900 uppercase italic skew-x-[-3deg]">
              Cotizador Inteligente de Ingeniería y Seguridad
            </h2>
            <p className="text-zinc-650 mt-4 text-sm sm:text-base leading-relaxed">
              Seleccione abajo los componentes de ingeniería de su interés. El sistema calculará una estimación referencial basada en los precios vigentes en el mercado peruano.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            
            {/* Catalog Selector Panel (col 7) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-[#ffffff] p-6 border-4 border-zinc-900 shadow-[8px_8px_0px_0px_rgba(24,24,27,1)] space-y-6 text-left">
                <h4 className="font-extrabold text-zinc-900 text-base uppercase tracking-wider flex items-center gap-2 border-b-2 border-zinc-900 pb-3">
                  <Calculator className="w-5 h-5 text-orange-600 animate-pulse" /> Catálogo de Servicios y Soluciones
                </h4>
                <p className="text-zinc-500 text-xs font-medium">
                  Agregue todos los ítems técnicos que requiera cotizar para su proyecto. Puede modificar cantidades desde su hoja de presupuesto a la derecha.
                </p>

                {/* Grid of Areas mini selector tab */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {ESTIMATE_CATALOG.map((item) => {
                    const isAdded = selectedItems.some(si => si.item.id === item.id);
                    return (
                      <div 
                        key={item.id} 
                        className={`bg-[#fafaf8] border-2 p-5 rounded-none flex flex-col justify-between transition-all border-zinc-900 ${isAdded ? "bg-orange-50 shadow-[5px_5px_0px_0px_rgba(234,88,12,1)] scale-[1.01]" : "shadow-[4px_4px_0px_0px_rgba(24,24,27,1)] hover:shadow-[6px_6px_0px_0px_rgba(24,24,27,1)]"}`}
                      >
                        <div className="space-y-2">
                          <div className="flex justify-between items-start">
                            <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-none font-mono text-white bg-zinc-900">
                              {item.category === "electricidad" ? "⚡ Electricidad" : item.category === "electronica" ? "🛡️ Electrónica" : "⚙️ Mecánica"}
                            </span>
                            <span className="text-orange-650 font-black font-mono text-xs">
                              Ref: S/. {item.basePrice}
                            </span>
                          </div>
                          <h5 className="font-black text-xs sm:text-sm text-zinc-900 leading-tight uppercase tracking-tight">
                            {item.name}
                          </h5>
                          <p className="text-[11px] text-zinc-650 leading-normal font-medium">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-zinc-350 flex items-center justify-between">
                          <span className="text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-wider">
                            Unidad: {item.unit}
                          </span>
                          <button
                            onClick={() => handleAddCatalogItem(item)}
                            className={`text-xs px-4 py-2 rounded-none font-bold border-2 border-zinc-900 uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all ${isAdded ? "bg-zinc-900 text-white" : "bg-orange-600 text-white shadow-[2px_2px_0px_0px_rgba(24,24,27,1)] hover:shadow-none"}`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" /> Añadido
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" /> Agregar
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quoting Summary Document Generator Sheet (col 5) */}
            <div className="lg:col-span-12">
              
              {/* Presupuesto Sheet Container */}
              <div 
                className="bg-white text-zinc-900 border-4 border-zinc-900 p-6 sm:p-8 space-y-6 shadow-[10px_10px_0px_0px_rgba(24,24,27,1)] relative animate-none"
                id="quote-document"
              >
                
                {/* Header branding on invoice sheet */}
                <div className="flex justify-between items-start border-b-2 border-zinc-900 pb-4">
                  <div>
                    <h3 className="font-sans text-xl font-black tracking-tighter text-zinc-900 uppercase italic skew-x-[-2deg]">
                      INGESAM S.A.C
                    </h3>
                    <p className="text-[9px] text-zinc-500 font-mono tracking-wider font-bold">
                      R.U.C. 20601452140 • SERVICIOS DE INGENIERÍA GENERAL
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-black text-white bg-orange-600 border-2 border-zinc-900 px-3 py-1.5 mr-2">
                      Proforma
                    </span>
                    <p className="text-[10px] font-mono font-bold mt-2 text-zinc-650">
                      {quoteNumber}
                    </p>
                  </div>
                </div>

                {/* Items loop */}
                <div className="space-y-4">
                  <h4 className="text-xs uppercase font-black text-zinc-400 tracking-wider font-mono border-b border-zinc-200 pb-1 flex items-center justify-between text-left">
                    <span>Detalle de los Servicios Cotizados</span>
                    {selectedItems.length > 0 && <span className="text-orange-600 font-extrabold">{selectedItems.length} ítems</span>}
                  </h4>

                  {selectedItems.length === 0 ? (
                    <div className="text-center py-12 bg-zinc-50 border-4 border-dashed border-zinc-900">
                      <Calculator className="w-10 h-10 text-zinc-400 mx-auto mb-3 animate-bounce" />
                      <p className="text-xs text-zinc-900 font-black uppercase tracking-wider">
                        Ningún ítem seleccionado aún.
                      </p>
                      <p className="text-[11px] text-zinc-500 max-w-[280px] mx-auto mt-2 font-medium">
                        Haga clic en el botón "Agregar" de cualquiera de nuestras soluciones técnicas del catálogo para armar su proforma al instante.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
                      {selectedItems.map((si, sIdx) => {
                        let itemPrice = si.item.basePrice;
                        let lineTotal = itemPrice * si.quantity;
                        return (
                          <div key={sIdx} className="bg-[#fafaf8] p-4 border-2 border-zinc-900 flex justify-between items-center text-xs shadow-[2px_2px_0px_0px_rgba(24,24,27,1)] text-left flex-wrap sm:flex-nowrap gap-4">
                            <div className="space-y-1.5 max-w-[280px]">
                              <p className="font-extrabold text-zinc-900 text-xs sm:text-sm uppercase tracking-tight" title={si.item.name}>
                                {si.item.name}
                              </p>
                              {si.item.qtyMultiplierLabel && (
                                <p className="text-[9.5px] text-zinc-500 uppercase font-bold tracking-wider">
                                  Configuración: {si.quantity} {si.item.qtyMultiplierLabel}
                                </p>
                              )}
                              
                              {/* Custom sub-formulators based on specific technical laws */}
                              {si.item.id === "pozo-a-tierra-nuevo" && (
                                <div className="space-y-1 block mt-1">
                                  <label className="text-[9px] text-zinc-550 font-black block uppercase tracking-wider">Resistencia Objetivo:</label>
                                  <select 
                                    value={si.specValue || 15} 
                                    onChange={(e) => handleUpdateSpec(si.item.id, Number(e.target.value))}
                                    className="text-[10px] bg-white border-2 border-zinc-900 font-bold p-1 rounded-none outline-none focus:bg-orange-50"
                                  >
                                    <option value={15}>15 Ohms (Comercial / INDECI)</option>
                                    <option value={5}>5 Ohms (Servidores / Alta precisión)</option>
                                    <option value={20}>20 Ohms (Uso general estándar)</option>
                                  </select>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center space-x-4 ml-auto sm:ml-0">
                              {/* Quantity Control */}
                              <div className="flex items-center space-x-1.5 bg-white border-2 border-zinc-900 rounded-none p-1 shadow-[2px_2px_0px_0px_rgba(24,24,27,1)]">
                                <button 
                                  onClick={() => handleUpdateQty(si.item.id, -1)}
                                  className="p-1 hover:bg-zinc-100 rounded-none text-zinc-900 cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="font-mono font-black px-1.5 text-xs sm:text-sm">{si.quantity}</span>
                                <button 
                                  onClick={() => handleUpdateQty(si.item.id, 1)}
                                  className="p-1 hover:bg-zinc-100 rounded-none text-zinc-900 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="text-right">
                                <p className="font-mono font-black text-zinc-900 text-sm">
                                  S/. {lineTotal.toLocaleString("es-PE")}
                                </p>
                                <button
                                  onClick={() => handleRemoveEstimatorItem(si.item.id)}
                                  className="text-[9px] text-red-600 hover:underline font-black uppercase tracking-wider mt-1 cursor-pointer"
                                >
                                  Quitar
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Totals Section */}
                {selectedItems.length > 0 && (
                  <div className="border-t-2 border-zinc-900 pt-4 space-y-2 text-left">
                    <div className="flex justify-between items-center text-xs font-medium">
                      <span className="text-zinc-500 uppercase tracking-wider font-bold">Subtotal referencial (Presupuesto)</span>
                      <span className="font-mono font-black">S/. {(calculatedTotal * 0.82).toLocaleString("es-PE", { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-medium">
                      <span className="text-zinc-500 uppercase tracking-wider font-bold">I.G.V (18%)</span>
                      <span className="font-mono font-black">S/. {(calculatedTotal * 0.18).toLocaleString("es-PE", { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-t-2 border-dashed border-zinc-900 pt-2 font-bold">
                      <span className="text-zinc-900 uppercase tracking-wider font-black">Total Estimado Oficial</span>
                      <span className="font-mono text-lg text-orange-600 font-extrabold">S/. {calculatedTotal.toLocaleString("es-PE", { minimumFractionDigits: 2 })}</span>
                    </div>
                    <p className="text-[9px] text-zinc-400 italic text-center mt-2 border-t border-zinc-100 pt-2 font-mono uppercase font-bold">
                      *Precios incluyen viáticos básicos Lima Metropolitana. No representa oferta contractual vinculante sin visita previa.*
                    </p>
                  </div>
                )}

                {/* Cliente Contact Fields */}
                <div className="space-y-3.5 pt-2 text-left">
                  <h4 className="text-xs uppercase font-black text-zinc-400 tracking-wider font-mono">
                    Datos para el Informe de Ingeniería
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <input 
                      type="text" 
                      placeholder="Tu nombre completo"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full text-xs p-3.5 bg-white border-2 border-zinc-900 rounded-none focus:outline-none focus:bg-orange-50 focus:ring-0 font-bold placeholder-zinc-400 shadow-[2px_2px_0px_0px_rgba(24,24,27,1)] focus:shadow-none transition-all"
                    />
                    <input 
                      type="tel" 
                      placeholder="Celular (WhatsApp)"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full text-xs p-3.5 bg-white border-2 border-zinc-900 rounded-none focus:outline-none focus:bg-orange-50 focus:ring-0 font-bold placeholder-zinc-400 shadow-[2px_2px_0px_0px_rgba(24,24,27,1)] focus:shadow-none transition-all"
                    />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Ubicación / Distrito (ej. Surco, Chorrillos, Lurín)"
                    value={clientLocation}
                    onChange={(e) => setClientLocation(e.target.value)}
                    className="w-full text-xs p-3.5 bg-white border-2 border-zinc-900 rounded-none focus:outline-none focus:bg-orange-50 focus:ring-0 font-bold placeholder-zinc-400 shadow-[2px_2px_0px_0px_rgba(24,24,27,1)] focus:shadow-none transition-all"
                  />
                  <textarea 
                    rows={2}
                    placeholder="Especificación adicional (ej: dimensiones del pozo, potencia de bomba, etc.)"
                    value={clientComment}
                    onChange={(e) => setClientComment(e.target.value)}
                    className="w-full text-xs p-3.5 bg-white border-2 border-zinc-900 rounded-none focus:outline-none focus:bg-orange-50 focus:ring-0 font-bold placeholder-zinc-400 resize-none shadow-[2px_2px_0px_0px_rgba(24,24,27,1)] focus:shadow-none transition-all"
                  ></textarea>
                </div>

                {/* Interactive conversion actions */}
                {selectedItems.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <button
                      onClick={handleSendWhatsAppEstimate}
                      className="w-full bg-orange-600 hover:bg-zinc-900 text-white font-black py-4 px-4 border-2 border-zinc-900 rounded-none text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(24,24,27,1)] cursor-pointer transition-all hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
                    >
                      <Phone className="w-4 h-4 fill-current text-white" />
                      Enviar Cotización Oficial a WhatsApp
                    </button>
                    
                    <button
                      onClick={handlePrintQuote}
                      className="w-full bg-white hover:bg-zinc-100 text-zinc-905 font-black py-3 px-4 border-2 border-zinc-900 rounded-none text-xs uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer shadow-[3px_3px_0px_0px_rgba(24,24,27,1)] transition-all hover:shadow-none hover:translate-x-[1.5px] hover:translate-y-[1.5px]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Imprimir / Descargar Proforma PDF
                    </button>
                  </div>
                )}

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ==========================================
          INGESABOT LIVE TECHNICAL AI ASSISTANT (SECURE GEMINI 3 FLASH)
          ========================================== */}
      <section id="ia-assistant" className="py-20 px-4 max-w-7xl mx-auto border-t-4 border-zinc-900">
        <div className="grid lg:grid-cols-12 gap-12 items-stretch">
          
          {/* Diagnostic Sidebar (selector) column 5 */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6 text-left">
            <div className="space-y-6">
              <div className="inline-flex items-center space-x-2 bg-orange-100 border-2 border-zinc-900 py-1.5 px-3.5 text-orange-650 text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(24,24,27,1)] mb-3">
                <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                <span>Asesor Inteligente Incorporado 🇵🇪</span>
              </div>

              <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 tracking-tight leading-tight uppercase italic skew-x-[-3deg]">
                Conversa con nuestro Ingeniero Supervisor de IA
              </h2>

              <p className="text-zinc-700 text-sm sm:text-base leading-relaxed">
                ¿Tienes preguntas específicas sobre el Código Nacional de Electricidad o necesitas dimensionar el cable para tu tablero? Nuestro bot analiza normativas peruanas al instante para brindarte respuestas técnicas detalladas.
              </p>

              {/* Quick suggestion prompt chips */}
              <div className="space-y-3 pt-2">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest font-mono">
                  Preguntas recomendadas para formular:
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {[
                    "¿Fórmula técnica para medir ohmios de pozo a tierra?",
                    "¿Qué especifica Defensa Civil de tableros eléctricos?",
                    "¿Cómo calcular la altura oficial de cerco para un condominio?",
                    "Pautas para cambiar un rebobinado de bomba sumergible"
                  ].map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSuggestionChip(q)}
                      className="text-left text-xs bg-white hover:bg-zinc-900 hover:text-white border-2 border-zinc-900 text-zinc-900 py-2 px-3 rounded-none transition-all shadow-[3px_3px_0px_0px_rgba(24,24,27,1)] font-extrabold cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live technician disclaimer contact block */}
            <div className="bg-zinc-900 border-4 border-zinc-900 text-white p-6 shadow-[6px_6px_0px_0px_#ea580c] space-y-4">
              <h4 className="font-black text-white text-xs uppercase tracking-widest font-mono border-b border-zinc-800 pb-2">
                ¿Deseas visitas en obra hoy mismo?
              </h4>
              <p className="text-zinc-300 text-xs font-medium">
                Nuestros ingenieros expertos acuden al lugar en menos de 24 horas para realizar auditorías térmicas o mediciones de puesta a tierra oficiales.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <div className="bg-white border-2 border-zinc-900 p-2 text-zinc-900">
                  <Phone className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider font-mono font-bold">Línea de Ingeniería directo</p>
                  <p className="text-sm sm:text-base font-black text-white">+51 926 892 342</p>
                </div>
              </div>
            </div>

          </div>

          {/* Central AI Message Board column 7 */}
          <div className="lg:col-span-7 bg-[#ffffff] border-4 border-zinc-900 p-6 sm:p-8 flex flex-col justify-between shadow-[8px_8px_0px_0px_rgba(24,24,27,1)] relative min-h-[500px]">
            
            {/* Header chat panel status */}
            <div className="flex justify-between items-center border-b-2 border-zinc-900 pb-4 mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 border-2 border-zinc-900 bg-orange-600 rounded-none flex items-center justify-center relative shadow-[2.5px_2.5px_0px_0px_rgba(24,24,27,1)]">
                  <Terminal className="w-5 h-5 text-white" />
                  <span className="w-3 h-3 rounded-none bg-emerald-400 border-2 border-zinc-900 absolute bottom-[-4px] right-[-4px]"></span>
                </div>
                <div className="text-left">
                  <h4 className="font-black text-sm text-zinc-900 flex items-center gap-1.5 font-sans uppercase">
                    IngesaBot <span className="bg-zinc-900 text-white text-[9px] px-1 py-0.5 font-mono">IA v3.5</span>
                  </h4>
                  <p className="text-[9.5px] text-emerald-600 font-bold uppercase tracking-wider">Línea técnica activa • Conectado</p>
                </div>
              </div>
              <button 
                onClick={() => setChatMessages([
                  {
                    id: "welcome",
                    role: "assistant",
                    content: "¡Listo! He vaciado nuestra conversación. Cuéntame qué nuevo requerimiento o avería técnica tienes actualmente en tu instalación."
                  }
                ])}
                className="text-xs text-orange-600 hover:underline uppercase font-black tracking-widest cursor-pointer"
              >
                Limpiar Chat
              </button>
            </div>

            {/* Chat Content Display List */}
            <div className="flex-1 overflow-y-auto max-h-[355px] space-y-4 pr-1 mb-4 no-scrollbar">
              {chatMessages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`p-4 rounded-none text-xs sm:text-sm max-w-[85%] leading-relaxed border-2 border-zinc-900 ${msg.role === "user" ? "bg-orange-100 text-zinc-900 font-bold shadow-[3px_3px_0px_0px_rgba(24,24,27,1)]" : "bg-white text-zinc-900 font-medium shadow-[3px_3px_0px_0px_#ea580c] whitespace-pre-wrap text-left bg-[#ffffff]"}`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              
              {/* Typing indicator simulator */}
              {isAiLoading && (
                <div className="flex justify-start">
                  <div className="bg-zinc-100 border-2 border-zinc-900 text-zinc-800 rounded-none p-3.5 flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 bg-orange-600 animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-orange-600 animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-orange-600 animate-bounce [animation-delay:0.4s]"></span>
                    <span className="text-[11px] text-zinc-650 font-mono font-bold uppercase tracking-wide pl-1">Redactando análisis...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Suggestion alert notice based on quote state if they built quote */}
            {selectedItems.length > 0 && !chatMessages.some(m => m.id.startsWith("inject")) && (
              <div className="bg-orange-50 border-2 border-zinc-900 p-3 mb-3 text-zinc-900 text-xs flex justify-between items-center shadow-[2.5px_2.5px_0px_0px_rgba(24,24,27,1)]">
                <span className="font-bold">¿Quieres que la IA revise tu cotización actual?</span>
                <button
                  onClick={() => {
                    const quoteDetails = selectedItems.map(it => `${it.quantity} x ${it.item.name}`).join(", ");
                    handleSuggestionChip(`Me gustaría un consejo técnico para mi selección de cotas: ${quoteDetails}. ¿Qué requisitos de espacio ocupan para el inicio de las obras?`);
                  }}
                  className="bg-zinc-900 text-white font-black uppercase text-[10px] tracking-wider border border-zinc-900 hover:bg-orange-600 px-3 py-1.5 cursor-pointer"
                >
                  Analizar Presupuesto
                </button>
              </div>
            )}

            {/* Input Submission Bar */}
            <form onSubmit={handleChatSubmit} className="flex gap-2 relative">
              <input 
                type="text" 
                placeholder="Escribe tu consulta de tuberías, puesta a tierra, alarmas..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={isAiLoading}
                className="flex-1 bg-white text-zinc-900 placeholder-zinc-400 border-2 border-zinc-900 px-4 py-3.5 text-xs sm:text-sm focus:outline-none focus:bg-orange-50 disabled:opacity-50 font-medium shadow-[2.5px_2.5px_0px_0px_rgba(24,24,27,1)] focus:shadow-none focus:translate-x-[2px] focus:translate-y-[2px] transition-all"
              />
              <button 
                type="submit" 
                disabled={isAiLoading || !chatInput.trim()}
                className="bg-orange-600 text-white border-2 border-zinc-900 p-3.5 flex items-center justify-center cursor-pointer shadow-[2.5px_2.5px_0px_0px_rgba(24,24,27,1)] active:shadow-none hover:bg-zinc-900 disabled:opacity-45 transition-all outline-none animate-none"
                id="submit-ia-chat"
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </form>

            {/* Mini prompt instructions info standard */}
            <div className="text-center text-[10px] text-zinc-550 mt-2.5 font-mono">
              IA integrada mediante API con Gemini 3 Flash. No se guardan datos personales sensibles.
            </div>

          </div>

        </div>
      </section>

      {/* ==========================================
          QUALITY CERTIFICATIONS, BRANDS & TESTIMONIALS (TRUST)
          ========================================== */}
      <section className="bg-slate-100 py-20 px-4">
        <div className="max-w-7xl mx-auto space-y-16">
          
          {/* Section: Peru Regulatory Compliance Standards block */}
          <div className="grid md:grid-cols-4 gap-6 items-center text-left border-b-4 border-zinc-900 pb-12">
            
            <div className="md:col-span-1 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-600 font-mono block">
                Cumplimiento Legal Obligatorio
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-zinc-900 tracking-tight uppercase italic skew-x-[-2deg]">
                Certificados y Reglas Técnicas
              </h3>
              <p className="text-zinc-650 text-xs leading-relaxed font-medium">
                Nuestras ingenierías y planos cumplen los requisitos oficiales solicitados por las gerencias de desarrollo urbano de las municipalidades del Perú.
              </p>
            </div>

            <div className="md:col-span-3 grid sm:grid-cols-3 gap-6">
              {[
                { title: "Código Nacional de Electricidad", desc: "Regula las cargas térmicas, disyuntores diferenciales de fuga y el correcto tendido de cables de cobre puro.", ref: "CNE 2011/2026" },
                { title: "Normas Internacionales NFPA", desc: "Estándares rigurosos para la ubicación idónea de alarmas y estaciones de humo direccionables.", ref: "NFPA 72 & NFPA 101" },
                { title: "Defensa Civil (INDECI)", desc: "Exige el mantenimiento anual de los pozos de puesta a tierra y medición de Ohm con firma colegiada.", ref: "Certificado Ley N° 28976" }
              ].map((norm, idx) => (
                <div key={idx} className="bg-[#fafaf8] p-5 border-2 border-zinc-900 shadow-[3px_3px_0px_0px_rgba(24,24,27,1)] space-y-2 relative">
                  <span className="text-[9.5px] font-mono font-black text-orange-600 uppercase tracking-widest block">
                    {norm.ref}
                  </span>
                  <h4 className="font-extrabold text-[#000000] text-xs sm:text-sm uppercase tracking-tight">
                    {norm.title}
                  </h4>
                  <p className="text-zinc-700 text-[11px] leading-relaxed font-medium">
                    {norm.desc}
                  </p>
                </div>
              ))}
            </div>

          </div>

          {/* Section: Testimonials carousel */}
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight uppercase italic skew-x-[-2deg]">
                Opiniones de Nuestros Clientes
              </h3>
              <p className="text-zinc-650 text-sm mt-1 uppercase tracking-wide font-bold">
                Garantía acreditada por juntas de propietarios, corporativos y gerentes de prevención en Lima.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((test, index) => (
                <div key={index} className="bg-white p-6 border-2 border-zinc-900 shadow-[5px_5px_0px_0px_rgba(24,24,27,1)] flex flex-col justify-between text-left">
                  <div>
                    <div className="flex items-center space-x-1 mb-3">
                      {[...Array(test.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-orange-500 text-orange-600" />
                      ))}
                    </div>
                    <p className="text-zinc-800 text-xs sm:text-sm italic font-medium leading-relaxed mb-6">
                      "{test.comment}"
                    </p>
                  </div>
                  
                  <div className="pt-4 border-t-2 border-dashed border-zinc-200 flex justify-between items-end">
                    <div>
                      <h5 className="font-black text-xs text-zinc-900 uppercase">
                        {test.clientName}
                      </h5>
                      <p className="text-[10px] text-zinc-600 font-bold uppercase leading-none mt-1">
                        {test.role}
                      </p>
                      <p className="text-[10px] text-orange-600 font-black mt-1 font-mono uppercase tracking-wider">
                        {test.company}
                      </p>
                    </div>
                    <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest font-mono">
                      {test.location}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ==========================================
          OFFICIAL CORPORATE FOOTER
          ========================================== */}
      <footer id="contacto" className="bg-zinc-950 text-white pt-16 pb-8 border-t-4 border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-4 gap-12 border-b-2 border-zinc-900 pb-12 mb-8 text-left">
          
          {/* Logo brand */}
          <div className="space-y-4">
            <span className="font-sans text-xl font-black tracking-tight text-white flex items-center uppercase italic skew-x-[-3deg]">
              INGESAM
              <span className="bg-orange-650 text-white text-[9px] font-mono px-2 py-0.5 ml-2 border border-zinc-900 rounded-none">
                S.A.C
              </span>
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed font-mono">
              Soluciones integrales de primer nivel en electrónica industrial, seguridad perimétrica contra intrusos, montaje eléctrico de alta y baja tensión y mantenimiento de bombas y fluidos mecánicos en todo el Perú.
            </p>
          </div>

          {/* Quick Technical Services link index */}
          <div>
            <h4 className="font-black text-xs uppercase tracking-widest text-orange-500 font-mono mb-4">
              Nuestras Especialidades
            </h4>
            <ul className="space-y-2 text-xs text-zinc-300 font-medium">
              <li>• Pozos a Tierra (Construcción & Firma CIP)</li>
              <li>• Sistemas de Detección Contra Incendio NFPA</li>
              <li>• Cercos Eléctricos de Seguridad Disuasivos</li>
              <li>• Rebobinado e Instalación de Electrobombas</li>
              <li>• CCTV IP y Cámaras de Seguridad de alta definición</li>
              <li>• Tableros Eléctricos de Fuerza y Control General</li>
            </ul>
          </div>

          {/* Contact Details peruanos */}
          <div>
            <h4 className="font-black text-xs uppercase tracking-widest text-orange-500 font-mono mb-4">
              Oficina de Atención Técnica
            </h4>
            <ul className="space-y-3 text-xs text-zinc-300">
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                <span>{APP_ADDRESS}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <span>{APP_PHONE}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <span>{APP_EMAIL}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <span>Atención Técnica: Lun - Sáb 8:00 AM - 6:00 PM (Llamada urgente 24/7)</span>
              </li>
            </ul>
          </div>

          {/* Direct call schedule button */}
          <div className="space-y-4">
            <h4 className="font-black text-xs uppercase tracking-widest text-orange-500 font-mono mb-4">
              ¿Requieres un Ingeniero Residente?
            </h4>
            <p className="text-xs text-zinc-450 leading-relaxed font-mono">
              Comunícate de manera inmediata por correo o agenda una auditoría de puesta a tierra vía WhatsApp directo.
            </p>
            <a 
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hola%20INGESAM,%2520requiero%20un%20ingeniero%20residente%20para%20una%20visita%20técnica%20presencial%2520coordinada.`}
              className="bg-orange-600 border-2 border-zinc-900 text-white hover:bg-white hover:text-zinc-900 font-black uppercase text-xs tracking-wider block text-center py-3.5 shadow-[4px_4px_0px_0px_rgba(24,24,27,1)] active:shadow-none hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
              target="_blank"
              referrerPolicy="no-referrer"
            >
              Agendar Visita en Obra
            </a>
          </div>

        </div>

        {/* Legal copyrights peru */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-[11px] text-zinc-500 font-mono">
          <span>© 2026 INGESAM SERVICIOS GENERALES S.A.C. | Todos los derechos reservados.</span>
          <span className="mt-2 sm:mt-0">Lima - Perú • R.U.C. 20601452140</span>
        </div>
      </footer>

    </div>
  );
}
